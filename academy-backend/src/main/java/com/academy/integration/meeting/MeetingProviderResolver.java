package com.academy.integration.meeting;

import com.academy.entity.Conference;
import com.academy.entity.User;
import com.academy.entity.enums.MeetingProviderType;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Central place that picks which {@link IMeetingProvider} to use.
 *
 * The active provider is chosen by {@code app.conference.provider} (default JITSI)
 * and can be overridden per-conference via {@link Conference#getMeetingProvider()}.
 * Switching the whole platform to LiveKit/Daily/Zoom later is a one-line config
 * change — no code, schema or frontend change.
 */
@Slf4j
@Component
public class MeetingProviderResolver {

    private final Map<MeetingProviderType, IMeetingProvider> providers = new EnumMap<>(MeetingProviderType.class);
    private final List<IMeetingProvider> providerBeans;

    @Value("${app.conference.provider:JITSI}")
    private MeetingProviderType defaultProvider;

    public MeetingProviderResolver(List<IMeetingProvider> providerBeans) {
        this.providerBeans = providerBeans;
    }

    @PostConstruct
    void index() {
        for (IMeetingProvider p : providerBeans) {
            providers.put(p.getType(), p);
        }
        log.info("Meeting providers registered: {} — default: {}", providers.keySet(), defaultProvider);
    }

    /** The provider type new conferences are bound to. */
    public MeetingProviderType defaultType() {
        return defaultProvider == null ? MeetingProviderType.NONE : defaultProvider;
    }

    /** Resolve a provider implementation by type, if one is registered. */
    public Optional<IMeetingProvider> resolve(MeetingProviderType type) {
        if (type == null || type == MeetingProviderType.NONE) return Optional.empty();
        return Optional.ofNullable(providers.get(type));
    }

    /** Provider bound to a specific conference (falls back to the default). */
    public Optional<IMeetingProvider> forConference(Conference conference) {
        MeetingProviderType type = conference.getMeetingProvider();
        if (type == null || type == MeetingProviderType.NONE) type = defaultProvider;
        return resolve(type);
    }

    // ── Null-safe convenience wrappers (return sensible defaults when NONE) ──────

    public String roomUrl(Conference conference) {
        return forConference(conference).map(p -> p.getRoomUrl(conference)).orElse(null);
    }

    public MeetingConnection joinInfo(Conference conference, User user, boolean asHost) {
        return forConference(conference)
                .map(p -> p.getJoinInfo(conference, user, asHost))
                .orElseGet(() -> MeetingConnection.builder()
                        .provider(MeetingProviderType.NONE)
                        .roomId(conference.getMeetingRoomId())
                        .joinUrl(null)
                        .token(null)
                        .build());
    }

    public void endRoom(Conference conference) {
        forConference(conference).ifPresent(p -> p.endRoom(conference));
    }
}
