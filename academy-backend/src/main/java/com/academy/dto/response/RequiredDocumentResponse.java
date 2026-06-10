package com.academy.dto.response;

import com.academy.entity.RequiredDocument;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RequiredDocumentResponse {
    private UUID id;
    private String label;
    private String labelAr;
    private Integer copies;
    private Boolean requiresLegalization;
    private Integer orderIndex;

    public static RequiredDocumentResponse fromEntity(RequiredDocument d) {
        return RequiredDocumentResponse.builder()
                .id(d.getId())
                .label(d.getLabel())
                .labelAr(d.getLabelAr())
                .copies(d.getCopies())
                .requiresLegalization(d.getRequiresLegalization())
                .orderIndex(d.getOrderIndex())
                .build();
    }
}
