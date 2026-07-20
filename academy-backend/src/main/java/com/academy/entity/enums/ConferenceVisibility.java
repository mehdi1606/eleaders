package com.academy.entity.enums;

/**
 * Who can see / join a conference.
 *
 * <pre>
 *   PUBLIC   → any authenticated user
 *   ENROLLED → users enrolled in the linked course (host + admin always)
 *   PRIVATE  → host (owning instructor) + admin only
 * </pre>
 */
public enum ConferenceVisibility {
    PUBLIC,
    ENROLLED,
    PRIVATE
}
