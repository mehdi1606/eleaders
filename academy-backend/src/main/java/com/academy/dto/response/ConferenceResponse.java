package com.academy.dto.response;

import com.academy.entity.Conference;
import com.academy.entity.enums.ConferenceStatus;
import com.academy.entity.enums.ConferenceVisibility;
import com.academy.entity.enums.MeetingProviderType;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Conference payload. Field names match the frontend {@code Conference} type
 * exactly (startDateTime, thumbnailUrl, instructorName…) — do not rename.
 * {@code meetingUrl} is resolved by the service via the active meeting provider.
 */
@Data
@NoArgsConstructor
public class ConferenceResponse {

    private UUID id;
    private String title;
    private String description;

    private UUID courseId;
    private String courseName;

    private UUID instructorId;
    private String instructorName;
    private String instructorAvatar;

    private LocalDateTime startDateTime;   // ← entity.scheduledStart
    private Integer durationMinutes;

    private ConferenceStatus status;
    private ConferenceVisibility visibility;

    private String thumbnailUrl;           // ← entity.thumbnail
    private Integer participantsCount;

    private MeetingProviderType meetingProvider;
    private String meetingRoomId;
    private String meetingUrl;             // set by service (provider-resolved)

    private LocalDateTime startedAt;
    private LocalDateTime endedAt;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static ConferenceResponse fromEntity(Conference c) {
        ConferenceResponse r = new ConferenceResponse();
        populate(r, c);
        return r;
    }

    /** Shared field mapping — reused by {@link ConferenceDetailResponse}. */
    protected static void populate(ConferenceResponse r, Conference c) {
        r.setId(c.getId());
        r.setTitle(c.getTitle());
        r.setDescription(c.getDescription());
        if (c.getCourse() != null) {
            r.setCourseId(c.getCourse().getId());
            r.setCourseName(c.getCourse().getTitle());
        }
        if (c.getInstructor() != null) {
            r.setInstructorId(c.getInstructor().getId());
            r.setInstructorName(c.getInstructor().getFullName());
            r.setInstructorAvatar(c.getInstructor().getAvatarUrl());
        }
        r.setStartDateTime(c.getScheduledStart());
        r.setDurationMinutes(c.getDurationMinutes());
        r.setStatus(c.getStatus());
        r.setVisibility(c.getVisibility());
        r.setThumbnailUrl(c.getThumbnail());
        r.setParticipantsCount(c.getParticipantsCount());
        r.setMeetingProvider(c.getMeetingProvider());
        r.setMeetingRoomId(c.getMeetingRoomId());
        r.setStartedAt(c.getStartedAt());
        r.setEndedAt(c.getEndedAt());
        r.setCreatedAt(c.getCreatedAt());
        r.setUpdatedAt(c.getUpdatedAt());
    }
}
