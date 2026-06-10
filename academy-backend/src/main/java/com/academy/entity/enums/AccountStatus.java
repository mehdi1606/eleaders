package com.academy.entity.enums;

/**
 * Lifecycle of a student account on the JLM platform (free — no payment).
 *
 * Flow:
 *   register            -> PENDING_EMAIL
 *   confirm email code  -> PENDING_VALIDATION
 *   coordinator approve -> ACTIVE
 *   coordinator reject  -> REJECTED
 *
 * Non-student accounts (instructor, coordinator, admin...) are created ACTIVE.
 */
public enum AccountStatus {

    /** Registered, must confirm the email code that was sent. Cannot log in yet. */
    PENDING_EMAIL,

    /** Email confirmed. Can log in only to upload documents and view status. No course access. */
    PENDING_VALIDATION,

    /** Validated by the coordinator. Full access (scoped to the student's prefecture). */
    ACTIVE,

    /** Rejected by the coordinator (e.g. invalid documents). No access. */
    REJECTED,

    /** Temporarily disabled by staff. No access. */
    SUSPENDED
}
