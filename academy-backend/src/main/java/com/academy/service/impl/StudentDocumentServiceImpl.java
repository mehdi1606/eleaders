package com.academy.service.impl;

import com.academy.dto.response.StudentDocumentResponse;
import com.academy.entity.RequiredDocument;
import com.academy.entity.StudentDocument;
import com.academy.entity.User;
import com.academy.entity.enums.AccountStatus;
import com.academy.entity.enums.DocumentStatus;
import com.academy.entity.enums.UserRole;
import com.academy.exception.BadRequestException;
import com.academy.exception.ResourceNotFoundException;
import com.academy.exception.UnauthorizedException;
import com.academy.repository.RequiredDocumentRepository;
import com.academy.repository.StudentDocumentRepository;
import com.academy.security.UserPrincipal;
import com.academy.service.SecureDocumentStorageService;
import com.academy.service.StudentDocumentService;
import com.academy.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class StudentDocumentServiceImpl implements StudentDocumentService {

    private final StudentDocumentRepository documentRepository;
    private final RequiredDocumentRepository requiredDocumentRepository;
    private final SecureDocumentStorageService storage;
    private final UserService userService;

    @Override
    @Transactional(readOnly = true)
    public List<StudentDocumentResponse> getMyDocuments() {
        User me = getCurrentUser();
        return documentRepository.findByUserIdOrderByCreatedAtDesc(me.getId())
                .stream()
                .map(StudentDocumentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public StudentDocumentResponse upload(UUID requiredDocumentId, org.springframework.web.multipart.MultipartFile file) {
        User me = getCurrentUser();
        if (me.getRole() != UserRole.STUDENT) {
            throw new BadRequestException("Only students upload validation documents");
        }
        if (me.getAccountStatus() != AccountStatus.PENDING_VALIDATION
                && me.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new BadRequestException("Your account is not awaiting documents");
        }

        RequiredDocument req = requiredDocumentRepository.findById(requiredDocumentId)
                .orElseThrow(() -> new ResourceNotFoundException("Required document not found"));

        // The requirement must belong to the student's own prefecture.
        if (me.getPrefecture() == null || req.getPrefecture() == null
                || !req.getPrefecture().getId().equals(me.getPrefecture().getId())) {
            throw new BadRequestException("This document is not required for your prefecture");
        }

        String storedPath = storage.store(file, me.getId().toString());

        // One upload per requirement — replace the previous file/record if present.
        StudentDocument doc = documentRepository.findByUserIdOrderByCreatedAtDesc(me.getId()).stream()
                .filter(d -> d.getRequiredDocument() != null
                        && d.getRequiredDocument().getId().equals(requiredDocumentId))
                .findFirst()
                .orElseGet(StudentDocument::new);

        if (doc.getFilePath() != null) {
            storage.delete(doc.getFilePath());
        }

        doc.setUser(me);
        doc.setRequiredDocument(req);
        doc.setFilePath(storedPath);
        doc.setOriginalFileName(sanitizeName(file.getOriginalFilename()));
        doc.setContentType(file.getContentType());
        doc.setFileSize(file.getSize());
        doc.setStatus(DocumentStatus.PENDING);
        doc.setReviewNote(null);
        doc.setReviewedBy(null);
        doc.setReviewedAt(null);

        doc = documentRepository.save(doc);
        log.info("Student {} uploaded document for requirement {}", me.getId(), requiredDocumentId);
        return StudentDocumentResponse.fromEntity(doc);
    }

    @Override
    @Transactional
    public void deleteMyDocument(UUID documentId) {
        User me = getCurrentUser();
        StudentDocument doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        if (!doc.getUser().getId().equals(me.getId())) {
            throw new UnauthorizedException("You can only delete your own documents");
        }
        storage.delete(doc.getFilePath());
        documentRepository.delete(doc);
    }

    @Override
    @Transactional(readOnly = true)
    public DocumentResource download(UUID documentId) {
        User me = getCurrentUser();
        StudentDocument doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));

        if (!canAccess(me, doc)) {
            throw new UnauthorizedException("You are not allowed to access this document");
        }

        Resource resource = storage.loadAsResource(doc.getFilePath());
        String filename = doc.getOriginalFileName() != null ? doc.getOriginalFileName() : "document";
        String contentType = doc.getContentType() != null ? doc.getContentType() : "application/octet-stream";
        return new DocumentResource(resource, contentType, filename);
    }

    // ── authorization ───────────────────────────────────────────────────────

    /** Owner, staff (ADMIN / CHEF_DE_PROJET), or the coordinator of the student's prefecture. */
    private boolean canAccess(User me, StudentDocument doc) {
        if (doc.getUser().getId().equals(me.getId())) {
            return true;
        }
        if (me.getRole() == UserRole.ADMIN || me.getRole() == UserRole.CHEF_DE_PROJET) {
            return true;
        }
        if (me.getRole() == UserRole.COORDINATEUR
                && me.getPrefecture() != null
                && doc.getUser().getPrefecture() != null
                && me.getPrefecture().getId().equals(doc.getUser().getPrefecture().getId())) {
            return true;
        }
        return false;
    }

    private User getCurrentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userService.findById(principal.getId());
    }

    /** Strip any path components and cap length — never trust the client filename. */
    private String sanitizeName(String name) {
        if (name == null || name.isBlank()) {
            return null;
        }
        String base = name.replaceAll(".*[/\\\\]", "");
        return base.length() > 200 ? base.substring(base.length() - 200) : base;
    }
}
