package com.academy.integration.meeting;

import com.academy.entity.Conference;
import com.academy.entity.User;
import com.academy.entity.enums.MeetingProviderType;

/**
 * Abstraction over a live-meeting backend (Jitsi, LiveKit, Daily, Zoom…).
 *
 * The rest of the application depends ONLY on this interface, never on a concrete
 * SDK. To add/replace a provider, implement this interface as a Spring
 * {@code @Component} and select it via {@code app.conference.provider}. No frontend
 * or schema change is required — the {@link Conference} simply stores which
 * provider + room id it is bound to.
 */
public interface IMeetingProvider {

    /** Which provider this implementation represents. */
    MeetingProviderType getType();

    /**
     * Provision (or deterministically derive) a room for a conference and return
     * its provider-specific room identifier. Called when a conference is created.
     */
    String createRoom(Conference conference);

    /**
     * Base join URL for the room (no per-user token) — safe to expose in listings.
     * Returns {@code null} if the provider cannot build a URL yet.
     */
    String getRoomUrl(Conference conference);

    /**
     * Full connection details for a specific user joining the room, including a
     * per-user access token when the provider requires one.
     */
    MeetingConnection getJoinInfo(Conference conference, User user, boolean asHost);

    /** Tear the room down when a conference ends (no-op for ephemeral providers). */
    void endRoom(Conference conference);
}
