package com.academy.service;

import com.academy.dto.request.DocumentReviewRequest;
import com.academy.dto.response.PageResponse;
import com.academy.dto.response.StudentDetailResponse;
import com.academy.dto.response.StudentDocumentResponse;
import com.academy.dto.response.StudentQuizAttemptSummary;
import com.academy.dto.response.StudentSummaryResponse;
import com.academy.entity.enums.AccountStatus;

import java.util.List;
import java.util.UUID;

/**
 * Coordinator operations. A COORDINATEUR is scoped to the students of their own
 * prefecture; ADMIN / CHEF_DE_PROJET act across all prefectures.
 */
public interface CoordinatorService {

    PageResponse<StudentSummaryResponse> getStudents(int page, int size, String search, AccountStatus status);

    StudentDetailResponse getStudent(UUID studentId);

    StudentDocumentResponse reviewDocument(UUID documentId, DocumentReviewRequest request);

    /** Grant access (PENDING_VALIDATION -> ACTIVE). */
    StudentSummaryResponse activateStudent(UUID studentId);

    /** Reject the account with an optional reason. */
    StudentSummaryResponse rejectStudent(UUID studentId, String reason);

    /** Returns per-quiz attempt summaries for a student. */
    List<StudentQuizAttemptSummary> getStudentQuizAttempts(UUID studentId);

    /** Deletes the student's oldest attempt on a quiz, freeing one attempt slot. */
    void grantQuizAttempt(UUID studentId, UUID quizId);
}
