package com.academy.dto.response;

import com.academy.entity.enums.MeetingProviderType;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.UUID;

/**
 * Returned by POST /conferences/{id}/join — the provider-resolved connection
 * details the client uses to enter the room (once a streaming SDK is wired in).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConferenceJoinResponse {
    private UUID conferenceId;
    private MeetingProviderType provider;
    private String roomId;
    private String joinUrl;
    private String token;
    private Boolean isHost;
}
