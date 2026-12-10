package com.campusfind.features.auth;

import com.campusfind.domain.auth.UserRole;
import com.campusfind.domain.auth.UserStatus;
import com.campusfind.features.audit.AuditService;
import com.campusfind.features.auth.dto.AuthResponse;
import com.campusfind.features.auth.dto.LoginRequest;
import com.campusfind.features.auth.dto.MessageResponse;
import com.campusfind.features.auth.dto.RegisterRequest;
import com.campusfind.features.auth.dto.UserResponse;
import com.campusfind.infrastructure.persistence.entity.UserEntity;
import com.campusfind.infrastructure.persistence.repository.UserRepository;
import com.campusfind.infrastructure.security.JwtTokenService;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private static final Pattern UOM_EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@uom\\.lk$");

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;
    private final AuditService auditService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenService jwtTokenService,
            AuditService auditService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenService = jwtTokenService;
        this.auditService = auditService;
    }

    public static String normalizeEmail(String email) {
        if (email == null) {
            return null;
        }
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public static boolean isValidUomEmail(String email) {
        if (email == null) {
            return false;
        }
        String normalized = normalizeEmail(email);
        if (!UOM_EMAIL_PATTERN.matcher(normalized).matches()) {
            return false;
        }
        String localPart = normalized.substring(0, normalized.indexOf('@'));
        return !localPart.startsWith(".") && !localPart.endsWith(".") && !localPart.contains("..");
    }

    @Transactional
    public MessageResponse register(RegisterRequest request) {
        String normalizedEmail = normalizeEmail(request.email());

        if (!isValidUomEmail(normalizedEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only University of Moratuwa email addresses (@uom.lk) are allowed.");
        }

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email address is already registered.");
        }

        // Public registration assigns ONLY the STUDENT role; no email verification required
        UserEntity user = new UserEntity(
                normalizedEmail,
                passwordEncoder.encode(request.password()),
                request.fullName().trim(),
                UserRole.STUDENT);

        userRepository.save(user);

        auditService.recordSuccess(
                user.getId(),
                normalizedEmail,
                "STUDENT",
                "USER_REGISTERED",
                "USER",
                user.getId().toString(),
                "Student account registered");

        return new MessageResponse("Registration successful. You may now log in with your @uom.lk account.");
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = normalizeEmail(request.email());

        if (!isValidUomEmail(normalizedEmail)) {
            auditService.recordFailure(
                    null,
                    normalizedEmail,
                    "ANONYMOUS",
                    "USER_LOGIN_FAILED",
                    "USER",
                    null,
                    "Login failed: Non-@uom.lk email domain");
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only University of Moratuwa email addresses (@uom.lk) are allowed.");
        }

        UserEntity user = userRepository.findByEmail(normalizedEmail).orElse(null);
        if (user == null) {
            auditService.recordFailure(
                    null,
                    normalizedEmail,
                    "ANONYMOUS",
                    "USER_LOGIN_FAILED",
                    "USER",
                    null,
                    "Login failed: User not found");
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            auditService.recordFailure(
                    user.getId(),
                    normalizedEmail,
                    user.getRole().name(),
                    "USER_LOGIN_FAILED",
                    "USER",
                    user.getId().toString(),
                    "Login failed: Invalid credentials");
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        if (user.getStatus() != UserStatus.ACTIVE) {
            auditService.recordFailure(
                    user.getId(),
                    normalizedEmail,
                    user.getRole().name(),
                    "USER_LOGIN_FAILED",
                    "USER",
                    user.getId().toString(),
                    "Login failed: Account suspended or deactivated");
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Account is currently suspended or deactivated. Please contact the administrator.");
        }

        auditService.recordSuccess(
                user.getId(),
                normalizedEmail,
                user.getRole().name(),
                "USER_LOGIN_SUCCESS",
                "USER",
                user.getId().toString(),
                "User login successful");

        String accessToken = jwtTokenService.generateToken(user);
        return AuthResponse.bearer(accessToken, jwtTokenService.getExpirationMs() / 1000, UserResponse.fromEntity(user));
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String email) {
        UserEntity user = userRepository.findByEmail(normalizeEmail(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User profile not found."));
        return UserResponse.fromEntity(user);
    }
}
