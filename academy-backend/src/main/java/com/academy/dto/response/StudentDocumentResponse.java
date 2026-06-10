package com.academy.dto.response;

import com.academy.entity.StudentDocument;
import com.academy.entity.enums.DocumentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentDocumentResponse {
    private UUID id;
    private UUID requiredDocumentId;
    private String requiredDocumentLabel;
    private String originalFileName;
    private String contentType;
    private Long fileSize;
    private DocumentStatus status;
    private String reviewNote;
    private LocalDateTime reviewedAt;
    private LocalDateTime uploadedAt;
    /** Authenticated, access-controlled download path (NOT a public /files URL). */
    private String downloadUrl;

    public static StudentDocumentResponse fromEntity(StudentDocument d) {
        return StudentDocumentResponse.builder()
                .id(d.getId())
                .requiredDocumentId(d.getRequiredDocument() != null ? d.getRequiredDocument().getId() : null)
                .requiredDocumentLabel(d.getRequiredDocument() != null ? d.getRequiredDocument().getLabel() : null)
                .originalFileName(d.getOriginalFileName())
                .contentType(d.getContentType())
                .fileSize(d.getFileSize())
                .status(d.getStatus())
                .reviewNote(d.getReviewNote())
                .reviewedAt(d.getReviewedAt())
                .uploadedAt(d.getCreatedAt())
                .downloadUrl("/api/v1/documents/" + d.getId() + "/download")
                .build();
    }
}
