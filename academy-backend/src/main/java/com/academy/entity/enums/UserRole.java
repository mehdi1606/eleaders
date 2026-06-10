package com.academy.entity.enums;

public enum UserRole {
    /** Beneficiary / learner. Self-registers, validated by a coordinator. */
    STUDENT,

    /** Creates courses. Courses require validation by a CHEF_DE_MATIERE before publishing. */
    INSTRUCTOR,

    /** Subject head: validates (publishes) courses and may create courses without validation. */
    CHEF_DE_MATIERE,

    /** Coordinator: manages the students of their own prefecture (grants access, resets quiz attempts). */
    COORDINATEUR,

    /** Project manager: oversight across coordinators/prefectures. */
    CHEF_DE_PROJET,

    /** Full platform administration: dashboard, statistics, configuration. */
    ADMIN
}
