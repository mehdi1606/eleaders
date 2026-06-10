package com.academy.service;

import com.academy.dto.request.*;
import com.academy.dto.response.AuthResponse;
import com.academy.dto.response.RegisterResponse;
import com.academy.dto.response.UserResponse;

public interface AuthService {

    /** Student registration — sends a confirmation code, returns NO tokens. */
    RegisterResponse register(RegisterRequest request);
    AuthResponse registerAdmin(RegisterRequest request);

    /** Confirm the email code; on success logs the student in (PENDING_VALIDATION). */
    AuthResponse confirmCode(ConfirmCodeRequest request);

    /** Re-issue a fresh confirmation code. */
    void resendCode(ResendCodeRequest request);

    AuthResponse login(LoginRequest request);

    AuthResponse refreshToken(RefreshTokenRequest request);

    void logout(String refreshToken);

    void logoutAll();

    void verifyEmail(VerifyEmailRequest request);

    void resendVerificationEmail(String email);

    void forgotPassword(ForgotPasswordRequest request);

    void resetPassword(ResetPasswordRequest request);

    UserResponse getCurrentUser();
}
