package com.academy.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * One row per (conference, user) — a participant's membership + presence state.
 * Aggregated attendance summary lives here; each individual join→leave session is
 * logged separately in {@link ConferenceAttendance}.
 */
@Entity
@Table(name = "conference_participants",
        uniqueConstraints = @UniqueConstraint(name = "uq_conf_participant", columnNames = {"conference_id", "user_id"}),
        indexes = {
                @Index(name = "idx_conf_participants_conference_id", columnList = "conference_id"),
                @Index(name = "idx_conf_participants_user_id", columnList = "user_id")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConferenceParticipant extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "conference_id", nullable = false)
    private Conference conference;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** Whether this participant hosts the session (the owning instructor). */
    @Column(name = "is_host", nullable = false)
    @Builder.Default
    private Boolean isHost = false;

    /** Currently present in the room. */
    @Column(name = "active", nullable = false)
    @Builder.Default
    private Boolean active = false;

    @Column(name = "first_joined_at")
    private LocalDateTime firstJoinedAt;

    @Column(name = "last_left_at")
    private LocalDateTime lastLeftAt;

    /** Accumulated presence time across all join→leave sessions. */
    @Column(name = "total_duration_seconds", nullable = false)
    @Builder.Default
    private Long totalDurationSeconds = 0L;
}
