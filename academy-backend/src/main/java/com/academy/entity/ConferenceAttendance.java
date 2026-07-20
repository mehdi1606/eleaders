package com.academy.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Attendance log: one row per join→leave session. A user who joins, leaves and
 * re-joins produces several rows. {@code durationSeconds} is filled on leave.
 */
@Entity
@Table(name = "conference_attendance", indexes = {
        @Index(name = "idx_conf_attendance_conference_id", columnList = "conference_id"),
        @Index(name = "idx_conf_attendance_user_id", columnList = "user_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConferenceAttendance extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "conference_id", nullable = false)
    private Conference conference;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "join_time", nullable = false)
    private LocalDateTime joinTime;

    @Column(name = "leave_time")
    private LocalDateTime leaveTime;

    /** Computed on leave = leaveTime - joinTime, in seconds. */
    @Column(name = "duration_seconds")
    private Long durationSeconds;
}
