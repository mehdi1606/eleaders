package com.academy.dto.response;

import com.academy.entity.User;
import com.academy.entity.enums.AccountStatus;
import com.academy.entity.enums.SubscriptionStatus;
import com.academy.entity.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private UUID id;
    private String email;
    private String fullName;
    private String avatarUrl;
    private String bio;
    private String phone;
    private UserRole role;
    private Boolean isEmailVerified;
    private SubscriptionStatus subscriptionStatus;
    private LocalDateTime subscriptionEndDate;
    private String socialLinks;
    private LocalDateTime createdAt;
    private Boolean mustChangePassword;

    // ── JLM fields ──────────────────────────────────────────────────────────
    private AccountStatus accountStatus;
    private LocalDate dateOfBirth;
    private Integer age;
    private UUID prefectureId;
    private String prefectureName;

    public static UserResponse fromEntity(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .avatarUrl(user.getAvatarUrl())
                .bio(user.getBio())
                .phone(user.getPhone())
                .role(user.getRole())
                .isEmailVerified(user.getIsEmailVerified())
                .subscriptionStatus(user.getSubscriptionStatus())
                .subscriptionEndDate(user.getSubscriptionEndDate())
                .socialLinks(user.getSocialLinks())
                .createdAt(user.getCreatedAt())
                .mustChangePassword(Boolean.TRUE.equals(user.getMustChangePassword()))
                .accountStatus(user.getAccountStatus())
                .dateOfBirth(user.getDateOfBirth())
                .age(user.getAge())
                .prefectureId(user.getPrefecture() != null ? user.getPrefecture().getId() : null)
                .prefectureName(user.getPrefecture() != null ? user.getPrefecture().getName() : null)
                .build();
    }
}
