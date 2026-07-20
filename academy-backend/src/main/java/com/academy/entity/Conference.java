package com.academy.entity;

import com.academy.entity.enums.ConferenceStatus;
import com.academy.entity.enums.ConferenceVisibility;
import com.academy.entity.enums.MeetingProviderType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * A scheduled / live conference (webinar) session.
 *
 * Streaming is intentionally NOT implemented here: {@link #meetingProvider} +
 * {@link #meetingRoomId} identify a room that a pluggable
 * {@code IMeetingProvider} resolves into a join URL at runtime, so any backend
 * (Jitsi, LiveKit, Daily, Zoom…) can be plugged in without schema changes.
 */
@Entity
@Table(name = "conferences", indexes = {
        @Index(name = "idx_conferences_course_id", columnList = "course_id"),
        @Index(name = "idx_conferences_instructor_id", columnList = "instructor_id"),
        @Index(name = "idx_conferences_status", columnList = "status"),
        @Index(name = "idx_conferences_scheduled_start", columnList = "scheduled_start")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Conference extends BaseEntity {

    /** Optional — a conference may be standalone (no course). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id")
    private Course course;

    /** The host instructor who owns/manages this conference. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "instructor_id", nullable = false)
    private User instructor;

    @Column(name = "title", nullable = false, length = 255)
    private String title;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "thumbnail", length = 1000)
    private String thumbnail;

    @Column(name = "scheduled_start", nullable = false)
    private LocalDateTime scheduledStart;

    @Column(name = "duration_minutes", nullable = false)
    @Builder.Default
    private Integer durationMinutes = 60;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private ConferenceStatus status = ConferenceStatus.UPCOMING;

    @Enumerated(EnumType.STRING)
    @Column(name = "visibility", nullable = false, length = 20)
    @Builder.Default
    private ConferenceVisibility visibility = ConferenceVisibility.ENROLLED;

    /** Provider-specific room identifier (assigned when the conference is created). */
    @Column(name = "meeting_room_id", length = 255)
    private String meetingRoomId;

    @Enumerated(EnumType.STRING)
    @Column(name = "meeting_provider", nullable = false, length = 20)
    @Builder.Default
    private MeetingProviderType meetingProvider = MeetingProviderType.NONE;

    /** Denormalised count of unique participants (updated on first join). */
    @Column(name = "participants_count", nullable = false)
    @Builder.Default
    private Integer participantsCount = 0;

    /** Set when the host actually starts the session. */
    @Column(name = "started_at")
    private LocalDateTime startedAt;

    /** Set when the session ends. */
    @Column(name = "ended_at")
    private LocalDateTime endedAt;

    /** Scheduled end = start + duration. */
    @Transient
    public LocalDateTime getScheduledEnd() {
        return scheduledStart == null ? null : scheduledStart.plusMinutes(durationMinutes == null ? 0 : durationMinutes);
    }
}
