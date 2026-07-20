package com.academy.dto.response;

import com.academy.entity.ConferenceParticipant;
import com.academy.entity.enums.UserRole;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * Participant payload — matches the frontend {@code ConferenceParticipant} type
 * ({ id, fullName, avatarUrl, role, isHost }). {@code id} is the user id.
 */
@Data
@NoArgsConstructor
public class ConferenceParticipantResponse {

    private UUID id;
    private String fullName;
    private String avatarUrl;
    private UserRole role;
    private Boolean isHost;
    private Boolean active;
    private Long totalDurationSeconds;

    public static ConferenceParticipantResponse fromEntity(ConferenceParticipant p) {
        ConferenceParticipantResponse r = new ConferenceParticipantResponse();
        r.setId(p.getUser().getId());
        r.setFullName(p.getUser().getFullName());
        r.setAvatarUrl(p.getUser().getAvatarUrl());
        r.setRole(p.getUser().getRole());
        r.setIsHost(p.getIsHost());
        r.setActive(p.getActive());
        r.setTotalDurationSeconds(p.getTotalDurationSeconds());
        return r;
    }
}
