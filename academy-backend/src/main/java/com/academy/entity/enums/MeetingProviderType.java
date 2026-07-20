package com.academy.entity.enums;

/**
 * Supported live-meeting backends. The actual streaming integration is pluggable
 * via {@code com.academy.integration.meeting.IMeetingProvider} — this enum only
 * records which provider a conference is bound to so it can be resolved later.
 *
 * NONE = no streaming backend wired yet (placeholder / future integration).
 */
public enum MeetingProviderType {
    NONE,
    JITSI,
    LIVEKIT,
    DAILY,
    ZOOM
}
