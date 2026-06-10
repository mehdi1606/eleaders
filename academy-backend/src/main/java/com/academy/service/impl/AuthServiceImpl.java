package com.academy.service.impl;

import com.academy.dto.request.*;
import com.academy.dto.response.AuthResponse;
import com.academy.dto.response.RegisterResponse;
import com.academy.dto.response.UserResponse;
import com.academy.entity.Prefecture;
import com.academy.entity.RefreshToken;
import com.academy.entity.User;
import com.academy.entity.enums.AccountStatus;
import com.academy.entity.enums.SubscriptionStatus;
import com.academy.entity.enums.UserRole;
import com.academy.exception.BadRequestException;
import com.academy.exception.ResourceNotFoundException;
import com.academy.exception.UnauthorizedException;
import com.academy.repository.PrefectureRepository;
import com.academy.repository.RefreshTokenRepository;
import com.academy.repository.UserRepository;
import com.academy.security.JwtTokenProvider;
import com.academy.security.UserPrincipal;
import com.academy.service.AuthService;
import com.academy.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;
    private final PrefectureRepository prefectureRepository;

    private static final int CODE_EXPIRY_MINUTES = 30;
    private static final int MAX_CODE_ATTEMPTS = 5;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    @Override
    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        String email = request.getEmail().toLowerCase().trim();
        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("Email is already registered");
        }
        if (request.getDateOfBirth() == null) {
            throw new BadRequestException("Date of birth is required");
        }
        if (request.getPrefectureId() == null) {
            throw new BadRequestException("Prefecture is required");
        }
        Prefecture prefecture = prefectureRepository.findById(request.getPrefectureId())
                .orElseThrow(() -> new BadRequestException("Selected prefecture does not exist"));
        if (!Boolean.TRUE.equals(prefecture.getIsActive())) {
            throw new BadRequestException("Selected prefecture is not available");
        }

        String code = generateConfirmationCode();

        User user = User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .phone(request.getPhone())
                .dateOfBirth(request.getDateOfBirth())
                .prefecture(prefecture)
                .role(UserRole.STUDENT)
                .isEmailVerified(false)
                .accountStatus(AccountStatus.PENDING_EMAIL)
                .emailConfirmationCode(code)
                .emailConfirmationCodeExpiresAt(LocalDateTime.now().plusMinutes(CODE_EXPIRY_MINUTES))
                .emailConfirmationAttempts(0)
                .subscriptionStatus(SubscriptionStatus.NONE)
                .isBanned(false)
                .build();

        user = userRepository.save(user);

        emailService.sendConfirmationCodeEmail(user, code);

        log.info("New student registered (pending email confirmation): {}", email);

        return RegisterResponse.builder()
                .email(user.getEmail())
                .fullName(user.getFullName())
                .accountStatus(user.getAccountStatus())
                .codeExpiresInMinutes(CODE_EXPIRY_MINUTES)
                .message("A 6-digit confirmation code has been sent to your email.")
                .build();
    }

    @Override
    @Transactional
    public AuthResponse confirmCode(ConfirmCodeRequest request) {
        String email = request.getEmail().toLowerCase().trim();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Invalid email or confirmation code"));

        if (Boolean.TRUE.equals(user.getIsEmailVerified())
                || user.getAccountStatus() != AccountStatus.PENDING_EMAIL) {
            throw new BadRequestException("This account has already been confirmed. Please log in.");
        }
        if (user.getEmailConfirmationCode() == null || user.getEmailConfirmationCodeExpiresAt() == null) {
            throw new BadRequestException("No active confirmation code. Please request a new one.");
        }
        if (user.getEmailConfirmationCodeExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Confirmation code has expired. Please request a new one.");
        }
        int attempts = user.getEmailConfirmationAttempts() == null ? 0 : user.getEmailConfirmationAttempts();
        if (attempts >= MAX_CODE_ATTEMPTS) {
            throw new BadRequestException("Too many incorrect attempts. Please request a new code.");
        }

        if (!constantTimeEquals(user.getEmailConfirmationCode(), request.getCode())) {
            user.setEmailConfirmationAttempts(attempts + 1);
            userRepository.save(user);
            throw new BadRequestException("Incorrect confirmation code.");
        }

        // Success — email confirmed, now awaiting coordinator validation.
        user.setIsEmailVerified(true);
        user.setAccountStatus(AccountStatus.PENDING_VALIDATION);
        user.setEmailConfirmationCode(null);
        user.setEmailConfirmationCodeExpiresAt(null);
        user.setEmailConfirmationAttempts(0);
        userRepository.save(user);

        log.info("Email confirmed for student: {}", email);

        // Log the student in so they can upload their documents (access stays gated to ACTIVE).
        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshToken = createRefreshToken(user, null);

        return AuthResponse.of(accessToken, refreshToken,
                jwtTokenProvider.getAccessTokenExpirationMs() / 1000,
                UserResponse.fromEntity(user));
    }

    @Override
    @Transactional
    public void resendCode(ResendCodeRequest request) {
        String email = request.getEmail().toLowerCase().trim();
        User user = userRepository.findByEmail(email).orElse(null);

        // Never reveal whether the email exists or its state.
        if (user == null || user.getAccountStatus() != AccountStatus.PENDING_EMAIL) {
            return;
        }

        String code = generateConfirmationCode();
        user.setEmailConfirmationCode(code);
        user.setEmailConfirmationCodeExpiresAt(LocalDateTime.now().plusMinutes(CODE_EXPIRY_MINUTES));
        user.setEmailConfirmationAttempts(0);
        userRepository.save(user);

        emailService.sendConfirmationCodeEmail(user, code);
        log.info("Confirmation code re-sent to: {}", email);
    }
    @Transactional
    public AuthResponse registerAdmin(RegisterRequest request) {
        // Create user with ADMIN role
        User user = User.builder()
                .email(request.getEmail().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .role(UserRole.ADMIN) // Set as ADMIN
                .isEmailVerified(true) // Auto-verify
                .build();

        user = userRepository.save(user);

        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshToken = createRefreshToken(user, null);

        return AuthResponse.of(accessToken, refreshToken,
                jwtTokenProvider.getAccessTokenExpirationMs() / 1000,
                UserResponse.fromEntity(user));
    }
    @Override
    @Transactional
    public AuthResponse login(LoginRequest request) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail().toLowerCase(),
                            request.getPassword()
                    )
            );
        } catch (DisabledException e) {
            // isEnabled() == false means the email is not yet confirmed.
            throw new UnauthorizedException("Please confirm your email. Enter the 6-digit code we sent you.");
        }

        SecurityContextHolder.getContext().setAuthentication(authentication);
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getIsBanned()) {
            throw new UnauthorizedException("Your account has been banned. Reason: " + user.getBanReason());
        }

        // Account lifecycle gate (free platform — coordinator validates students).
        switch (user.getAccountStatus()) {
            case PENDING_EMAIL ->
                    throw new UnauthorizedException("Please confirm your email. Enter the 6-digit code we sent you.");
            case REJECTED ->
                    throw new UnauthorizedException("Your registration was not approved. Please contact your coordinator.");
            case SUSPENDED ->
                    throw new UnauthorizedException("Your account has been suspended. Please contact your coordinator.");
            default -> { /* ACTIVE and PENDING_VALIDATION may sign in (validation pending users are gated to onboarding). */ }
        }

        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshToken = createRefreshToken(user, request.getDeviceInfo());

        log.info("User logged in: {}", user.getEmail());

        return AuthResponse.of(accessToken, refreshToken,
                jwtTokenProvider.getAccessTokenExpirationMs() / 1000,
                UserResponse.fromEntity(user));
    }

    @Override
    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(request.getRefreshToken())
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        if (!refreshToken.isValid()) {
            throw new UnauthorizedException("Refresh token has expired or been revoked");
        }

        User user = refreshToken.getUser();

        if (user.getIsBanned()) {
            throw new UnauthorizedException("Your account has been banned");
        }

        refreshToken.setIsRevoked(true);
        refreshTokenRepository.save(refreshToken);

        String newAccessToken = jwtTokenProvider.generateAccessToken(user);
        String newRefreshToken = createRefreshToken(user, refreshToken.getDeviceInfo());

        return AuthResponse.of(newAccessToken, newRefreshToken,
                jwtTokenProvider.getAccessTokenExpirationMs() / 1000,
                UserResponse.fromEntity(user));
    }

    @Override
    @Transactional
    public void logout(String refreshToken) {
        refreshTokenRepository.findByToken(refreshToken)
                .ifPresent(token -> {
                    token.setIsRevoked(true);
                    refreshTokenRepository.save(token);
                });
        SecurityContextHolder.clearContext();
    }

    @Override
    @Transactional
    public void logoutAll() {
        User currentUser = getCurrentUserEntity();
        refreshTokenRepository.revokeAllByUser(currentUser);
        SecurityContextHolder.clearContext();
        log.info("All sessions logged out for user: {}", currentUser.getEmail());
    }

    @Override
    @Transactional
    public void verifyEmail(VerifyEmailRequest request) {
        User user = userRepository.findByEmailVerificationToken(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid verification token"));

        if (user.getEmailVerificationTokenExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Verification token has expired");
        }

        user.setIsEmailVerified(true);
        user.setEmailVerificationToken(null);
        user.setEmailVerificationTokenExpiresAt(null);
        userRepository.save(user);

        emailService.sendWelcomeEmail(user);

        log.info("Email verified for user: {}", user.getEmail());
    }

    @Override
    @Transactional
    public void resendVerificationEmail(String email) {
        User user = userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getIsEmailVerified()) {
            throw new BadRequestException("Email is already verified");
        }

        String verificationToken = UUID.randomUUID().toString();
        user.setEmailVerificationToken(verificationToken);
        user.setEmailVerificationTokenExpiresAt(LocalDateTime.now().plusHours(24));
        userRepository.save(user);

        emailService.sendVerificationEmail(user, verificationToken);

        log.info("Verification email resent to: {}", email);
    }

    @Override
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase())
                .orElse(null);

        if (user != null) {
            String resetToken = UUID.randomUUID().toString();
            user.setPasswordResetToken(resetToken);
            user.setPasswordResetTokenExpiresAt(LocalDateTime.now().plusHours(1));
            userRepository.save(user);

            emailService.sendPasswordResetEmail(user, resetToken);
            log.info("Password reset email sent to: {}", request.getEmail());
        }
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByPasswordResetToken(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid reset token"));

        if (user.getPasswordResetTokenExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Reset token has expired");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setPasswordResetToken(null);
        user.setPasswordResetTokenExpiresAt(null);
        userRepository.save(user);

        refreshTokenRepository.revokeAllByUser(user);

        log.info("Password reset for user: {}", user.getEmail());
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser() {
        User user = getCurrentUserEntity();
        return UserResponse.fromEntity(user);
    }

    /** Cryptographically-strong 6-digit code, zero-padded. */
    private String generateConfirmationCode() {
        return String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
    }

    /** Constant-time comparison to avoid timing attacks on the confirmation code. */
    private boolean constantTimeEquals(String expected, String actual) {
        if (expected == null || actual == null) {
            return false;
        }
        return MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                actual.getBytes(StandardCharsets.UTF_8));
    }

    private String createRefreshToken(User user, String deviceInfo) {
        String token = UUID.randomUUID().toString();

        RefreshToken refreshToken = RefreshToken.builder()
                .token(token)
                .user(user)
                .expiresAt(LocalDateTime.now().plusDays(7))
                .createdAt(LocalDateTime.now())
                .isRevoked(false)
                .deviceInfo(deviceInfo)
                .build();

        refreshTokenRepository.save(refreshToken);

        return token;
    }

    private User getCurrentUserEntity() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new UnauthorizedException("Not authenticated");
        }

        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        return userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
