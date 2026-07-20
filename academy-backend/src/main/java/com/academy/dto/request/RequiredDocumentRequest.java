package com.academy.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RequiredDocumentRequest {

    @NotBlank
    @Size(max = 255)
    private String label;

    @Size(max = 255)
    private String labelAr;

    @Min(1)
    private Integer copies = 1;

    private Boolean requiresLegalization = false;

    private Integer orderIndex = 0;
}
