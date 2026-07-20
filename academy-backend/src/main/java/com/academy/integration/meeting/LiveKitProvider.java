package com.academy.integration.meeting;

import com.academy.entity.Conference;
import com.academy.entity.User;
import com.academy.entity.enums.MeetingProviderType;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * LiveKit provider (SFU). Room ids are derived from the conference id; a real
 * deployment mints a per-user access token signed with the LiveKit API key/secret.
 * The token generation is stubbed (see TODO) — the abstraction and wiring are in
 * place so the SDK can be dropped in without touching callers or the frontend.
 */
@Slf4j
@Component
public class LiveKitProvider implements IMeetingProvider {

    @Value("${app.conference.livekit.url:wss://your-livekit-host}")
    private String serverUrl;

    @Value("${app.conference.livekit.api-key:}")
    private String apiKey;

    @Value("${app.conference.livekit.api-secret:}")
    private String apiSecret;

    @Override
    public MeetingProviderType getType() {
        return MeetingProviderType.LIVEKIT;
    }

    @Override
    public String createRoom(Conference conference) {
        // LiveKit auto-creates rooms on first join; we just derive a stable name.
        // TODO(streaming): optionally pre-create via RoomServiceClient.createRoom(...)
        return "conf-" + conference.getId();
    }

    @Override
    public String getRoomUrl(Conference conference) {
        return serverUrl;
    }

    @Override
    public MeetingConnection getJoinInfo(Conference conference, User user, boolean asHost) {
        // TODO(streaming): build a real LiveKit AccessToken:
        //   new AccessToken(apiKey, apiSecret)
        //       .setIdentity(user.getId().toString())
        //       .setName(user.getFullName())
        //       .addGrant(new RoomJoin(true), room, canPublish = asHost, ...)
        //       .toJwt();
        String token = "TODO_LIVEKIT_TOKEN";
        return MeetingConnection.builder()
                .provider(MeetingProviderType.LIVEKIT)
                .roomId(conference.getMeetingRoomId())
                .joinUrl(serverUrl)
                .token(token)
                .build();
    }

    @Override
    public void endRoom(Conference conference) {
        // TODO(streaming): RoomServiceClient.deleteRoom(conference.getMeetingRoomId())
        log.debug("[LiveKit] endRoom requested for {}", conference.getMeetingRoomId());
    }
}
