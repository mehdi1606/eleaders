package com.academy.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Coordinator decision on a single uploaded document. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentReviewRequest {

    @NotNull(message = "Decision is required")
    private Boolean approved;

    @Size(max = 1000, message = "Note must not exceed 1000 characters")
    private String note;
}
