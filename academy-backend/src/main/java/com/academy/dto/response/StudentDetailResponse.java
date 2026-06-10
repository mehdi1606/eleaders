package com.academy.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/** A student plus their uploaded documents — for the coordinator review screen. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentDetailResponse {
    private StudentSummaryResponse student;
    private String rejectionReason;
    private List<StudentDocumentResponse> documents;
}
