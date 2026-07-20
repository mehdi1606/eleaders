package com.academy.integration.meeting;

import com.academy.entity.enums.MeetingProviderType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Everything a client needs to connect to a meeting room for one user:
 * the provider, the room id, the join URL and (optionally) a per-user access token.
 * Returned by {@link IMeetingProvider#getJoinInfo}.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MeetingConnection {
    private MeetingProviderType provider;
    private String roomId;
    private String joinUrl;
    /** Per-user access token (null for token-less providers such as public Jitsi). */
    private String token;
}
