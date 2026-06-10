package com.academy.entity;

import com.academy.entity.enums.DocumentStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * A file uploaded by a student to fulfill a {@link RequiredDocument}.
 *
 * SECURITY: filePath points to a NON-public storage directory. Files are never
 * served via /files/**; they are streamed only through an authenticated endpoint
 * that checks the requester is the owner, the owning coordinator, or staff.
 */
@Entity
@Table(name = "student_documents", indexes = {
        @Index(name = "idx_student_documents_user_id", columnList = "user_id"),
        @Index(name = "idx_student_documents_status", columnList = "status")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentDocument extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** Which requirement this upload fulfills. Nullable so the row survives if a requirement is removed. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "required_document_id")
    private RequiredDocument requiredDocument;

    /** Relative path inside the SECURE (non-public) document store. */
    @Column(name = "file_path", nullable = false, length = 500)
    private String filePath;

    @Column(name = "original_file_name", length = 255)
    private String originalFileName;

    @Column(name = "content_type", length = 100)
    private String contentType;

    @Column(name = "file_size")
    private Long fileSize;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private DocumentStatus status = DocumentStatus.PENDING;

    @Column(name = "review_note", columnDefinition = "TEXT")
    private String reviewNote;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by")
    private User reviewedBy;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;
}
