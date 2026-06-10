package com.academy.entity.enums;

/**
 * Review state of a single document a student uploaded for account validation.
 */
public enum DocumentStatus {

    /** Uploaded, awaiting coordinator review. */
    PENDING,

    /** Accepted by the coordinator. */
    APPROVED,

    /** Rejected by the coordinator (student must re-upload). */
    REJECTED
}
