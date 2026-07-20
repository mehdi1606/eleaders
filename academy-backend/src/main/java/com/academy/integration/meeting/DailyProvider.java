package com.academy.integration.meeting;

import com.academy.entity.Conference;
import com.academy.entity.User;
import com.academy.entity.enums.MeetingProviderType;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Daily.co provider. In production, rooms are created via the Daily REST API and
 * private rooms require a meeting token. Those REST calls are stubbed (see TODOs);
 * the room-url derivation is real so the flow works end-to-end once credentials
 * and the HTTP calls are added.
 */
@Slf4j
@Component
public class DailyProvider implements IMeetingProvider {

    @Value("${app.conference.daily.domain:https://your-domain.daily.co}")
    private String domain;

    @Value("${app.conference.daily.api-key:}")
    private String apiKey;

    @Override
    public MeetingProviderType getType() {
        return MeetingProviderType.DAILY;
    }

    @Override
    public String createRoom(Conference conference) {
        // TODO(streaming): POST https://api.daily.co/v1/rooms  (Authorization: Bearer apiKey)
        //                  body { name, properties:{ exp, eject_at_room_exp } }
        //                  → use the returned room name. For now derive deterministically.
        return "conf-" + conference.getId();
    }

    @Override
    public String getRoomUrl(Conference conference) {
        String roomId = conference.getMeetingRoomId() != null
                ? conference.getMeetingRoomId()
                : "conf-" + conference.getId();
        return trimTrailingSlash(domain) + "/" + roomId;
    }

    @Override
    public MeetingConnection getJoinInfo(Conference conference, User user, boolean asHost) {
        // TODO(streaming): POST https://api.daily.co/v1/meeting-tokens for private rooms
        //                  { properties: { room_name, is_owner: asHost, user_name } }
        return MeetingConnection.builder()
                .provider(MeetingProviderType.DAILY)
                .roomId(conference.getMeetingRoomId())
                .joinUrl(getRoomUrl(conference))
                .token(null)
                .build();
    }

    @Override
    public void endRoom(Conference conference) {
        // TODO(streaming): DELETE https://api.daily.co/v1/rooms/{name}
        log.debug("[Daily] endRoom requested for {}", conference.getMeetingRoomId());
    }

    private String trimTrailingSlash(String s) {
        return (s != null && s.endsWith("/")) ? s.substring(0, s.length() - 1) : s;
    }
}
