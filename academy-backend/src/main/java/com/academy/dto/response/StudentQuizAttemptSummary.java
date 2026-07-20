package com.academy.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/** Per-quiz attempt summary shown to a coordinator for a given student. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentQuizAttemptSummary {
    private UUID quizId;
    private String quizTitle;
    private String courseTitle;
    private int attemptCount;
    private int maxAttempts;
    private boolean allowRetake;
    private boolean passed;
    private Double bestPercentage;
    /** True when the student cannot start another attempt without a coordinator grant. */
    private boolean maxed;
}
