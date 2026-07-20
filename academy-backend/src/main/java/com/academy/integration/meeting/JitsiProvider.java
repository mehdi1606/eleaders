package com.academy.integration.meeting;

import com.academy.entity.Conference;
import com.academy.entity.User;
import com.academy.entity.enums.MeetingProviderType;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Jitsi Meet provider. Rooms are deterministic and ephemeral — the room id is
 * derived from the conference id, so no external provisioning call is needed for
 * public Jitsi. For a self-hosted / JaaS deployment, a JWT can be added in
 * {@link #getJoinInfo} (see TODO).
 */
@Slf4j
@Component
public class JitsiProvider implements IMeetingProvider {

    @Value("${app.conference.jitsi.base-url:https://meet.jit.si}")
    private String baseUrl;

    /** Prefix so room names are namespaced to this platform. */
    @Value("${app.conference.jitsi.room-prefix:eleaders-}")
    private String roomPrefix;

    @Override
    public MeetingProviderType getType() {
        return MeetingProviderType.JITSI;
    }

    @Override
    public String createRoom(Conference conference) {
        // Deterministic room id — no remote call required for public Jitsi.
        String roomId = roomPrefix + conference.getId();
        log.debug("[Jitsi] room '{}' ready for conference {}", roomId, conference.getId());
        return roomId;
    }

    @Override
    public String getRoomUrl(Conference conference) {
        String roomId = conference.getMeetingRoomId() != null
                ? conference.getMeetingRoomId()
                : roomPrefix + conference.getId();
        return trimTrailingSlash(baseUrl) + "/" + roomId;
    }

    @Override
    public MeetingConnection getJoinInfo(Conference conference, User user, boolean asHost) {
        // TODO(streaming): for JaaS / self-hosted Jitsi behind auth, mint a JWT here
        //                  (moderator = asHost) using the configured app id + secret.
        return MeetingConnection.builder()
                .provider(MeetingProviderType.JITSI)
                .roomId(conference.getMeetingRoomId())
                .joinUrl(getRoomUrl(conference))
                .token(null)
                .build();
    }

    @Override
    public void endRoom(Conference conference) {
        // Public Jitsi rooms are destroyed automatically once empty — nothing to do.
    }

    private String trimTrailingSlash(String s) {
        return (s != null && s.endsWith("/")) ? s.substring(0, s.length() - 1) : s;
    }
}
