package com.academy.entity;

import com.academy.entity.enums.AccountStatus;
import com.academy.entity.enums.SubscriptionStatus;
import com.academy.entity.enums.UserRole;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "users", indexes = {
        @Index(name = "idx_users_email", columnList = "email", unique = true),
        @Index(name = "idx_users_role", columnList = "role"),
        @Index(name = "idx_users_subscription_status", columnList = "subscription_status"),
        @Index(name = "idx_users_account_status", columnList = "account_status"),
        @Index(name = "idx_users_prefecture_id", columnList = "prefecture_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User extends BaseEntity {

    @Column(name = "email", nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "full_name", nullable = false, length = 100)
    private String fullName;

    @Column(name = "avatar_url", length = 500)
    private String avatarUrl;

    @Column(name = "bio", columnDefinition = "TEXT")
    private String bio;

    @Column(name = "phone", length = 20)
    private String phone;

    // ── JLM: identity & geography ──────────────────────────────────────────
    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    /**
     * Prefecture the user belongs to. For STUDENT: drives course visibility and
     * which coordinator validates them. For COORDINATEUR: the prefecture they manage.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prefecture_id")
    private Prefecture prefecture;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 20)
    @Builder.Default
    private UserRole role = UserRole.STUDENT;

    @Column(name = "is_email_verified", nullable = false)
    @Builder.Default
    private Boolean isEmailVerified = false;

    @Column(name = "email_verification_token")
    private String emailVerificationToken;

    @Column(name = "email_verification_token_expires_at")
    private LocalDateTime emailVerificationTokenExpiresAt;

    // ── JLM: account lifecycle (free platform — coordinator validates) ──────
    @Enumerated(EnumType.STRING)
    @Column(name = "account_status", nullable = false, length = 20)
    @Builder.Default
    private AccountStatus accountStatus = AccountStatus.ACTIVE;

    /** 6-digit email confirmation code (replaces link-based verification for students). */
    @Column(name = "email_confirmation_code", length = 10)
    private String emailConfirmationCode;

    @Column(name = "email_confirmation_code_expires_at")
    private LocalDateTime emailConfirmationCodeExpiresAt;

    /** Failed confirmation attempts since the current code was issued — used for lockout. */
    @Column(name = "email_confirmation_attempts", nullable = false)
    @Builder.Default
    private Integer emailConfirmationAttempts = 0;

    /** Reason shown when a coordinator rejects the account. */
    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;

    @Column(name = "password_reset_token")
    private String passwordResetToken;

    @Column(name = "password_reset_token_expires_at")
    private LocalDateTime passwordResetTokenExpiresAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "subscription_status", nullable = false, length = 20)
    @Builder.Default
    private SubscriptionStatus subscriptionStatus = SubscriptionStatus.NONE;

    @Column(name = "subscription_start_date")
    private LocalDateTime subscriptionStartDate;

    @Column(name = "subscription_end_date")
    private LocalDateTime subscriptionEndDate;

    @Column(name = "payzone_customer_id", length = 100)
    private String payzoneCustomerId;

    @Column(name = "is_banned", nullable = false)
    @Builder.Default
    private Boolean isBanned = false;

    @Column(name = "banned_at")
    private LocalDateTime bannedAt;

    @Column(name = "ban_reason")
    private String banReason;

    @Column(name = "last_login_at")
    private LocalDateTime lastLoginAt;

    @Column(name = "must_change_password", nullable = false)
    @Builder.Default
    private Boolean mustChangePassword = false;

    @Column(name = "social_links", columnDefinition = "TEXT")
    private String socialLinks;

    @Column(name = "notification_preferences", columnDefinition = "TEXT")
    private String notificationPreferences;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private Set<RefreshToken> refreshTokens = new HashSet<>();

    @OneToMany(mappedBy = "instructor", cascade = CascadeType.ALL)
    @Builder.Default
    private Set<Course> courses = new HashSet<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    @Builder.Default
    private Set<CourseEnrollment> enrollments = new HashSet<>();

    public boolean hasActiveSubscription() {
        return subscriptionStatus == SubscriptionStatus.ACTIVE &&
                subscriptionEndDate != null &&
                subscriptionEndDate.isAfter(LocalDateTime.now());
    }

    /** Age in completed years, or null if date of birth is unknown. Computed, not stored. */
    @Transient
    public Integer getAge() {
        return dateOfBirth == null ? null : Period.between(dateOfBirth, LocalDate.now()).getYears();
    }

    @Transient
    public boolean isActiveAccount() {
        return accountStatus == AccountStatus.ACTIVE;
    }
}
