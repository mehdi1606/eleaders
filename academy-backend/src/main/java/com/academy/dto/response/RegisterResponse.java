package com.academy.dto.response;

import com.academy.entity.enums.AccountStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Returned after student registration. Deliberately contains NO auth tokens:
 * the student must confirm the email code before obtaining a session.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RegisterResponse {
    private String email;
    private String fullName;
    private AccountStatus accountStatus;
    private int codeExpiresInMinutes;
    private String message;
}
