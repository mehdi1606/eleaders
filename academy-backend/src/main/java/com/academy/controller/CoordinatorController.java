package com.academy.controller;

import com.academy.dto.request.DocumentReviewRequest;
import com.academy.dto.response.ApiResponse;
import com.academy.dto.response.PageResponse;
import com.academy.dto.response.StudentDetailResponse;
import com.academy.dto.response.StudentDocumentResponse;
import com.academy.dto.response.StudentQuizAttemptSummary;
import com.academy.dto.response.StudentSummaryResponse;
import com.academy.entity.enums.AccountStatus;
import com.academy.service.CoordinatorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/coordinator")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('COORDINATEUR', 'ADMIN', 'CHEF_DE_PROJET')")
@Tag(name = "Coordinator", description = "Validate and manage students of a prefecture")
public class CoordinatorController {

    private final CoordinatorService coordinatorService;

    @GetMapping("/students")
    @Operation(summary = "List students of my prefecture (optional search/status filters)")
    public ResponseEntity<ApiResponse<PageResponse<StudentSummaryResponse>>> students(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) AccountStatus status) {
        return ResponseEntity.ok(ApiResponse.success(coordinatorService.getStudents(page, size, search, status)));
    }

    @GetMapping("/students/pending")
    @Operation(summary = "List students awaiting validation")
    public ResponseEntity<ApiResponse<PageResponse<StudentSummaryResponse>>> pending(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(ApiResponse.success(
                coordinatorService.getStudents(page, size, search, AccountStatus.PENDING_VALIDATION)));
    }

    @GetMapping("/students/{id}")
    @Operation(summary = "Get a student with their uploaded documents")
    public ResponseEntity<ApiResponse<StudentDetailResponse>> student(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(coordinatorService.getStudent(id)));
    }

    @PostMapping("/documents/{id}/review")
    @Operation(summary = "Approve or reject a single document")
    public ResponseEntity<ApiResponse<StudentDocumentResponse>> reviewDocument(
            @PathVariable UUID id,
            @Valid @RequestBody DocumentReviewRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Document reviewed",
                coordinatorService.reviewDocument(id, request)));
    }

    @PostMapping("/students/{id}/activate")
    @Operation(summary = "Grant the student access (activate the account)")
    public ResponseEntity<ApiResponse<StudentSummaryResponse>> activate(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success("Student activated",
                coordinatorService.activateStudent(id)));
    }

    @PostMapping("/students/{id}/reject")
    @Operation(summary = "Reject the student account")
    public ResponseEntity<ApiResponse<StudentSummaryResponse>> reject(
            @PathVariable UUID id,
            @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(ApiResponse.success("Student rejected",
                coordinatorService.rejectStudent(id, reason)));
    }

    @GetMapping("/students/{id}/quiz-attempts")
    @Operation(summary = "Get per-quiz attempt summaries for a student")
    public ResponseEntity<ApiResponse<List<StudentQuizAttemptSummary>>> quizAttempts(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(coordinatorService.getStudentQuizAttempts(id)));
    }

    @PostMapping("/students/{studentId}/quizzes/{quizId}/grant-attempt")
    @Operation(summary = "Grant the student one additional quiz attempt by removing their oldest attempt")
    public ResponseEntity<ApiResponse<Void>> grantAttempt(
            @PathVariable UUID studentId,
            @PathVariable UUID quizId) {
        coordinatorService.grantQuizAttempt(studentId, quizId);
        return ResponseEntity.ok(ApiResponse.success("Attempt granted", null));
    }
}
