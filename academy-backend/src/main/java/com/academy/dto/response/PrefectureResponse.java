package com.academy.dto.response;

import com.academy.entity.Prefecture;
import com.academy.entity.RequiredDocument;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PrefectureResponse {
    private UUID id;
    private String name;
    private String nameAr;
    private String code;
    private String region;
    private boolean hasGuide;
    private boolean isActive;
    private Integer orderIndex;
    private List<RequiredDocumentResponse> requiredDocuments;

    /** Lightweight — for dropdown lists (no documents). */
    public static PrefectureResponse summary(Prefecture p) {
        return PrefectureResponse.builder()
                .id(p.getId())
                .name(p.getName())
                .nameAr(p.getNameAr())
                .code(p.getCode())
                .region(p.getRegion())
                .hasGuide(p.getGuidePdfPath() != null && !p.getGuidePdfPath().isBlank())
                .isActive(Boolean.TRUE.equals(p.getIsActive()))
                .orderIndex(p.getOrderIndex())
                .build();
    }

    /** Full — includes the active required-document checklist. */
    public static PrefectureResponse withDocuments(Prefecture p) {
        PrefectureResponse r = summary(p);
        r.setRequiredDocuments(
                p.getRequiredDocuments().stream()
                        .filter(d -> Boolean.TRUE.equals(d.getIsActive()))
                        .sorted((a, b) -> Integer.compare(
                                a.getOrderIndex() == null ? 0 : a.getOrderIndex(),
                                b.getOrderIndex() == null ? 0 : b.getOrderIndex()))
                        .map(RequiredDocumentResponse::fromEntity)
                        .collect(Collectors.toList()));
        return r;
    }

    public static PrefectureResponse withDocuments(Prefecture p, List<RequiredDocument> docs) {
        PrefectureResponse r = summary(p);
        r.setRequiredDocuments(docs.stream()
                .map(RequiredDocumentResponse::fromEntity)
                .collect(Collectors.toList()));
        return r;
    }
}
