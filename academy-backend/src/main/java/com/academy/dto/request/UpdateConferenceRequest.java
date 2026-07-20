package com.academy.dto.request;

import com.academy.entity.enums.ConferenceStatus;
import com.academy.entity.enums.ConferenceVisibility;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

/**
 * Partial update — every field is optional; only non-null fields are applied.
 * Matches the frontend's UpdateConferenceRequest (Partial&lt;CreateConferenceRequest&gt;).
 */
@Data
public class UpdateConferenceRequest {

    @Size(min = 3, max = 255, message = "Title must be between 3 and 255 characters")
    private String title;

    private String description;

    private UUID courseId;

    private LocalDate startDate;

    private LocalTime startTime;

    @Min(value = 5, message = "Duration must be at least 5 minutes")
    @Max(value = 1440, message = "Duration cannot exceed 24 hours")
    private Integer durationMinutes;

    private ConferenceVisibility visibility;

    private String thumbnailUrl;

    private ConferenceStatus status;
}
