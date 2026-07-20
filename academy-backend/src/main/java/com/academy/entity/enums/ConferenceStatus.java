package com.academy.entity.enums;

/**
 * Lifecycle status of a live conference.
 *
 * <pre>
 *   UPCOMING  → scheduled, not started yet
 *   LIVE      → currently running (host started it)
 *   FINISHED  → ended
 *   CANCELLED → cancelled before it ran
 * </pre>
 */
public enum ConferenceStatus {
    UPCOMING,
    LIVE,
    FINISHED,
    CANCELLED
}
