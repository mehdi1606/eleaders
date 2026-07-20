package com.academy.dto.response;

import com.academy.entity.ConferenceAttendance;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/** Attendance session log entry (join → leave → duration). */
@Data
@NoArgsConstructor
public class ConferenceAttendanceResponse {

    private UUID id;
    private UUID userId;
    private String fullName;
    private String avatarUrl;
    private LocalDateTime joinTime;
    private LocalDateTime leaveTime;
    private Long durationSeconds;

    public static ConferenceAttendanceResponse fromEntity(ConferenceAttendance a) {
        ConferenceAttendanceResponse r = new ConferenceAttendanceResponse();
        r.setId(a.getId());
        r.setUserId(a.getUser().getId());
        r.setFullName(a.getUser().getFullName());
        r.setAvatarUrl(a.getUser().getAvatarUrl());
        r.setJoinTime(a.getJoinTime());
        r.setLeaveTime(a.getLeaveTime());
        r.setDurationSeconds(a.getDurationSeconds());
        return r;
    }
}
