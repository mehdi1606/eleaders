package com.academy.service.impl;

import com.academy.dto.response.CourseResponse;
import com.academy.dto.response.DashboardResponse;
import com.academy.dto.response.PageResponse;
import com.academy.dto.response.UserResponse;
import com.academy.entity.Course;
import com.academy.entity.CourseEnrollment;
import com.academy.entity.InstructorEarning;
import com.academy.entity.InstructorPayout;
import com.academy.entity.User;
import com.academy.entity.enums.EarningSourceType;
import com.academy.entity.enums.PayoutStatus;
import com.academy.entity.enums.UserRole;
import com.academy.exception.BadRequestException;
import com.academy.exception.ForbiddenException;
import com.academy.repository.CourseEnrollmentRepository;
import com.academy.repository.CourseRepository;
import com.academy.repository.InstructorEarningRepository;
import com.academy.repository.InstructorPayoutRepository;
import com.academy.security.UserPrincipal;
import com.academy.service.FileStorageService;
import com.academy.service.InstructorService;
import com.academy.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.Month;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InstructorServiceImpl implements InstructorService {

    private final InstructorEarningRepository earningRepository;
    private final InstructorPayoutRepository payoutRepository;
    private final CourseRepository courseRepository;
    private final CourseEnrollmentRepository enrollmentRepository;
    private final UserService userService;
    private final FileStorageService fileStorageService;

    @Value("${app.platform-fee-percentage:20}")
    private BigDecimal platformFeePercentage;

    @Value("${app.minimum-payout-amount:100}")
    private BigDecimal minimumPayoutAmount;

    // ── Dashboard ──────────────────────────────────────────────────────────────

    @Override
    public DashboardResponse.InstructorDashboard getDashboard() {
        User instructor = getCurrentInstructor();

        long totalStudents = enrollmentRepository.countStudentsByInstructor(instructor);
        long totalCourses  = courseRepository.countByInstructor(instructor);
        BigDecimal totalEarnings   = getTotalEarnings();
        BigDecimal pendingEarnings = getPendingEarnings();
        BigDecimal monthlyEarnings = getMonthlyEarnings();

        List<DashboardResponse.CourseStats>      topCourses         = getTopCourses(instructor, 5);
        List<DashboardResponse.RecentEnrollment> recentEnrollments  = getRecentEnrollments(instructor, 10);

        return DashboardResponse.InstructorDashboard.builder()
                .totalStudents((int) totalStudents)
                .totalCourses((int) totalCourses)
                .totalEarnings(totalEarnings)
                .pendingEarnings(pendingEarnings)
                .monthlyEarnings(monthlyEarnings)
                .topCourses(topCourses)
                .recentEnrollments(recentEnrollments)
                .build();
    }

    // ── Earnings summary ───────────────────────────────────────────────────────

    @Override
    public BigDecimal getTotalEarnings() {
        User instructor = getCurrentInstructor();
        BigDecimal total = earningRepository.sumTotalEarningsByInstructor(instructor);
        return total != null ? total : BigDecimal.ZERO;
    }

    @Override
    public BigDecimal getPendingEarnings() {
        User instructor = getCurrentInstructor();
        BigDecimal pending = earningRepository.sumPendingEarningsByInstructor(instructor);
        return pending != null ? pending : BigDecimal.ZERO;
    }

    @Override
    public BigDecimal getMonthlyEarnings() {
        User instructor = getCurrentInstructor();
        LocalDateTime startOfMonth = LocalDateTime.now()
                .withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0).withNano(0);
        BigDecimal monthly = earningRepository.sumEarningsByInstructorSince(instructor, startOfMonth);
        return monthly != null ? monthly : BigDecimal.ZERO;
    }

    // Earnings summary / paginated earnings / payouts / payout request removed
    // — free platform, no instructor payments.

    // ── Internal: create earning entry ────────────────────────────────────────

    @Override
    @Transactional
    public void createEarning(UUID instructorId, UUID courseId, UUID sourceId,
                              EarningSourceType sourceType, BigDecimal amount) {
        User instructor = userService.findById(instructorId);

        BigDecimal fee = amount.multiply(platformFeePercentage)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal netAmount = amount.subtract(fee);

        String description = generateEarningDescription(sourceType, amount);

        InstructorEarning earning = InstructorEarning.builder()
                .instructor(instructor)
                .sourceType(sourceType)
                .sourceId(sourceId)
                .courseId(courseId)
                .amount(amount)
                .platformFee(fee)
                .netAmount(netAmount)
                .description(description)
                .build();

        earningRepository.save(earning);
        log.info("Earning created for instructor: {} amount: {} net: {}",
                instructor.getEmail(), amount, netAmount);
    }

    // ── Private helpers ────────────────────────────────────────────────────────

    private List<DashboardResponse.CourseStats> getTopCourses(User instructor, int limit) {
        List<Course> courses = courseRepository.findByInstructor(instructor);
        return courses.stream()
                .map(course -> {
                    long enrollments = enrollmentRepository.countByCourse(course);
                    return DashboardResponse.CourseStats.builder()
                            .course(buildCourseResponse(course))
                            .enrollmentsCount((int) enrollments)
                            .revenue(BigDecimal.ZERO)
                            .averageRating(course.getRatingAverage())
                            .build();
                })
                .sorted((a, b) -> Integer.compare(b.getEnrollmentsCount(), a.getEnrollmentsCount()))
                .limit(limit)
                .collect(Collectors.toList());
    }

    private List<DashboardResponse.RecentEnrollment> getRecentEnrollments(User instructor, int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        Page<CourseEnrollment> enrollments =
                enrollmentRepository.findRecentEnrollmentsByInstructor(instructor, pageable);

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
        return enrollments.getContent().stream()
                .map(enrollment -> DashboardResponse.RecentEnrollment.builder()
                        .student(UserResponse.fromEntity(enrollment.getUser()))
                        .course(buildCourseResponse(enrollment.getCourse()))
                        .enrolledAt(enrollment.getEnrolledAt().format(formatter))
                        .build())
                .collect(Collectors.toList());
    }

    private CourseResponse buildCourseResponse(Course course) {
        CourseResponse response = CourseResponse.fromEntity(course);
        response.setThumbnailUrl(fileStorageService.getFileUrl(course.getThumbnailUrl()));
        if (response.getInstructor() != null && course.getInstructor() != null) {
            response.getInstructor().setAvatarUrl(
                    fileStorageService.getFileUrl(course.getInstructor().getAvatarUrl())
            );
        }
        return response;
    }

    private String generateEarningDescription(EarningSourceType sourceType, BigDecimal amount) {
        return switch (sourceType) {
            case COURSE_PURCHASE    -> "Course purchase — " + amount + " MAD";
            case SUBSCRIPTION_SHARE -> "Subscription revenue share — " + amount + " MAD";
        };
    }

    private User getCurrentInstructor() {
        User currentUser = getCurrentUser();
        if (currentUser.getRole() != UserRole.INSTRUCTOR
                && currentUser.getRole() != UserRole.ADMIN) {
            throw new ForbiddenException("Instructor access required");
        }
        return currentUser;
    }

    private User getCurrentUser() {
        UserPrincipal userPrincipal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userService.findById(userPrincipal.getId());
    }
}
