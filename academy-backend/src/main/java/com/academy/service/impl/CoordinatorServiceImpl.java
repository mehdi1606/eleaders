package com.academy.service.impl;

import com.academy.dto.request.DocumentReviewRequest;
import com.academy.dto.response.PageResponse;
import com.academy.dto.response.StudentDetailResponse;
import com.academy.dto.response.StudentDocumentResponse;
import com.academy.dto.response.StudentQuizAttemptSummary;
import com.academy.dto.response.StudentSummaryResponse;
import com.academy.entity.Quiz;
import com.academy.entity.QuizAttempt;
import com.academy.entity.StudentDocument;
import com.academy.entity.User;
import com.academy.entity.enums.AccountStatus;
import com.academy.entity.enums.DocumentStatus;
import com.academy.entity.enums.UserRole;
import com.academy.exception.BadRequestException;
import com.academy.exception.ResourceNotFoundException;
import com.academy.exception.UnauthorizedException;
import com.academy.repository.QuizAttemptRepository;
import com.academy.repository.QuizRepository;
import com.academy.repository.StudentDocumentRepository;
import com.academy.repository.UserRepository;
import com.academy.security.UserPrincipal;
import com.academy.service.CoordinatorService;
import com.academy.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CoordinatorServiceImpl implements CoordinatorService {

    private final UserRepository userRepository;
    private final StudentDocumentRepository documentRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final QuizRepository quizRepository;
    private final UserService userService;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<StudentSummaryResponse> getStudents(int page, int size, String search, AccountStatus status) {
        User me = getCurrentUser();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<User> result;
        if (isGlobal(me)) {
            if (StringUtils.hasText(search)) {
                result = userRepository.searchUsersByRole(UserRole.STUDENT, search.trim(), pageable);
            } else if (status != null) {
                result = userRepository.findByRoleAndAccountStatus(UserRole.STUDENT, status, pageable);
            } else {
                result = userRepository.findByRole(UserRole.STUDENT, pageable);
            }
        } else {
            UUID prefId = requirePrefecture(me);
            if (StringUtils.hasText(search)) {
                result = userRepository.searchStudentsByPrefecture(UserRole.STUDENT, prefId, search.trim(), pageable);
            } else if (status != null) {
                result = userRepository.findByRoleAndPrefectureIdAndAccountStatus(UserRole.STUDENT, prefId, status, pageable);
            } else {
                result = userRepository.findByRoleAndPrefectureId(UserRole.STUDENT, prefId, pageable);
            }
        }

        return PageResponse.from(result,
                u -> StudentSummaryResponse.fromEntity(u, documentRepository.countByUserId(u.getId())));
    }

    @Override
    @Transactional(readOnly = true)
    public StudentDetailResponse getStudent(UUID studentId) {
        User me = getCurrentUser();
        User student = loadManageableStudent(me, studentId);

        var documents = documentRepository.findByUserIdOrderByCreatedAtDesc(student.getId())
                .stream()
                .map(StudentDocumentResponse::fromEntity)
                .collect(Collectors.toList());

        return StudentDetailResponse.builder()
                .student(StudentSummaryResponse.fromEntity(student, documents.size()))
                .rejectionReason(student.getRejectionReason())
                .documents(documents)
                .build();
    }

    @Override
    @Transactional
    public StudentDocumentResponse reviewDocument(UUID documentId, DocumentReviewRequest request) {
        User me = getCurrentUser();
        StudentDocument doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));

        requireCanManage(me, doc.getUser());

        doc.setStatus(Boolean.TRUE.equals(request.getApproved()) ? DocumentStatus.APPROVED : DocumentStatus.REJECTED);
        doc.setReviewNote(request.getNote());
        doc.setReviewedBy(me);
        doc.setReviewedAt(LocalDateTime.now());
        doc = documentRepository.save(doc);

        log.info("Coordinator {} reviewed document {} -> {}", me.getId(), documentId, doc.getStatus());
        return StudentDocumentResponse.fromEntity(doc);
    }

    @Override
    @Transactional
    public StudentSummaryResponse activateStudent(UUID studentId) {
        User me = getCurrentUser();
        User student = loadManageableStudent(me, studentId);

        if (student.getAccountStatus() == AccountStatus.PENDING_EMAIL) {
            throw new BadRequestException("This student has not confirmed their email yet");
        }

        student.setAccountStatus(AccountStatus.ACTIVE);
        student.setRejectionReason(null);
        student = userRepository.save(student);

        log.info("Coordinator {} activated student {}", me.getId(), studentId);
        return StudentSummaryResponse.fromEntity(student, documentRepository.countByUserId(student.getId()));
    }

    @Override
    @Transactional
    public StudentSummaryResponse rejectStudent(UUID studentId, String reason) {
        User me = getCurrentUser();
        User student = loadManageableStudent(me, studentId);

        student.setAccountStatus(AccountStatus.REJECTED);
        student.setRejectionReason(reason != null && reason.length() > 500 ? reason.substring(0, 500) : reason);
        student = userRepository.save(student);

        log.info("Coordinator {} rejected student {}", me.getId(), studentId);
        return StudentSummaryResponse.fromEntity(student, documentRepository.countByUserId(student.getId()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentQuizAttemptSummary> getStudentQuizAttempts(UUID studentId) {
        User me = getCurrentUser();
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        requireCanManage(me, student);

        List<QuizAttempt> all = quizAttemptRepository.findByStudentOrderByCreatedAtDesc(student);

        Map<UUID, List<QuizAttempt>> byQuiz = all.stream()
                .collect(Collectors.groupingBy(a -> a.getQuiz().getId()));

        return byQuiz.values().stream()
                .map(attempts -> {
                    Quiz quiz = attempts.get(0).getQuiz();
                    int maxAttempts = quiz.getMaxAttempts() != null ? quiz.getMaxAttempts() : 3;
                    boolean allowRetake = Boolean.TRUE.equals(quiz.getAllowRetake());
                    int count = attempts.size();
                    boolean passed = attempts.stream().anyMatch(a -> Boolean.TRUE.equals(a.getPassed()));
                    Double best = attempts.stream()
                            .filter(a -> a.getPercentage() != null)
                            .mapToDouble(QuizAttempt::getPercentage)
                            .max()
                            .orElse(0.0);
                    boolean maxed = (!allowRetake && count > 0) || (allowRetake && count >= maxAttempts);
                    String courseTitle = quiz.getCourse() != null ? quiz.getCourse().getTitle() : null;

                    return StudentQuizAttemptSummary.builder()
                            .quizId(quiz.getId())
                            .quizTitle(quiz.getTitle())
                            .courseTitle(courseTitle)
                            .attemptCount(count)
                            .maxAttempts(maxAttempts)
                            .allowRetake(allowRetake)
                            .passed(passed)
                            .bestPercentage(best)
                            .maxed(maxed)
                            .build();
                })
                .sorted(Comparator.comparing(StudentQuizAttemptSummary::getQuizTitle))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void grantQuizAttempt(UUID studentId, UUID quizId) {
        User me = getCurrentUser();
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        requireCanManage(me, student);

        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));

        long count = quizAttemptRepository.countByQuizAndStudent(quiz, student);
        if (count == 0) return; // nothing to grant

        boolean allowRetake = Boolean.TRUE.equals(quiz.getAllowRetake());
        int maxAttempts = quiz.getMaxAttempts() != null ? quiz.getMaxAttempts() : 3;
        if (allowRetake && count < maxAttempts) return; // not maxed yet

        QuizAttempt oldest = quizAttemptRepository
                .findFirstByQuizAndStudentOrderByCreatedAtAsc(quiz, student)
                .orElseThrow(() -> new ResourceNotFoundException("No attempts found"));

        quizAttemptRepository.delete(oldest);
        log.info("Coordinator {} granted attempt to student {} on quiz {}", me.getId(), studentId, quizId);
    }

    // ── helpers ─────────────────────────────────────────────────────────────

    private User loadManageableStudent(User me, UUID studentId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        if (student.getRole() != UserRole.STUDENT) {
            throw new BadRequestException("Target user is not a student");
        }
        requireCanManage(me, student);
        return student;
    }

    private boolean isGlobal(User me) {
        // admin/chef_de_projet are always global; any role without a prefecture gets global view too
        return me.getRole() == UserRole.ADMIN
                || me.getRole() == UserRole.CHEF_DE_PROJET
                || me.getPrefecture() == null;
    }

    private void requireCanManage(User me, User student) {
        if (me.getRole() == UserRole.ADMIN || me.getRole() == UserRole.CHEF_DE_PROJET) {
            return;
        }
        if (me.getPrefecture() == null) {
            return; // no prefecture assigned → global access
        }
        if (me.getRole() == UserRole.COORDINATEUR
                && student.getPrefecture() != null
                && me.getPrefecture().getId().equals(student.getPrefecture().getId())) {
            return;
        }
        throw new UnauthorizedException("This student is not in your prefecture");
    }

    private UUID requirePrefecture(User me) {
        if (me.getPrefecture() == null) {
            throw new BadRequestException("No prefecture is assigned to your account. Contact an administrator.");
        }
        return me.getPrefecture().getId();
    }

    private User getCurrentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userService.findById(principal.getId());
    }
}
