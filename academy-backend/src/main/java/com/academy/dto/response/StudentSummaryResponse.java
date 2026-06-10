package com.academy.dto.response;

import com.academy.entity.User;
import com.academy.entity.enums.AccountStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/** Lean view of a student for coordinator listings. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentSummaryResponse {
    private UUID id;
    private String fullName;
    private String email;
    private String phone;
    private Integer age;
    private LocalDate dateOfBirth;
    private UUID prefectureId;
    private String prefectureName;
    private AccountStatus accountStatus;
    private long documentsCount;
    private LocalDateTime createdAt;

    public static StudentSummaryResponse fromEntity(User u, long documentsCount) {
        return StudentSummaryResponse.builder()
                .id(u.getId())
                .fullName(u.getFullName())
                .email(u.getEmail())
                .phone(u.getPhone())
                .age(u.getAge())
                .dateOfBirth(u.getDateOfBirth())
                .prefectureId(u.getPrefecture() != null ? u.getPrefecture().getId() : null)
                .prefectureName(u.getPrefecture() != null ? u.getPrefecture().getName() : null)
                .accountStatus(u.getAccountStatus())
                .documentsCount(documentsCount)
                .createdAt(u.getCreatedAt())
                .build();
    }
}
