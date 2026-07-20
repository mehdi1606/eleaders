package com.academy.dto.request;

import com.academy.entity.enums.ConferenceStatus;
import com.academy.entity.enums.ConferenceVisibility;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

/**
 * Payload to create a conference. Field names mirror exactly what the frontend
 * sends (startDate + startTime + thumbnailUrl) — do not rename.
 */
@Data
public class CreateConferenceRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 255, message = "Title must be between 3 and 255 characters")
    private String title;

    private String description;

    /** Optional — a conference can be standalone. */
    private UUID courseId;

    @NotNull(message = "Instructor is required")
    private UUID instructorId;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;      // yyyy-MM-dd

    @NotNull(message = "Start time is required")
    private LocalTime startTime;      // HH:mm

    @NotNull(message = "Duration is required")
    @Min(value = 5, message = "Duration must be at least 5 minutes")
    @Max(value = 1440, message = "Duration cannot exceed 24 hours")
    private Integer durationMinutes;

    @NotNull(message = "Visibility is required")
    private ConferenceVisibility visibility = ConferenceVisibility.ENROLLED;

    private String thumbnailUrl;

    private ConferenceStatus status = ConferenceStatus.UPCOMING;
}
