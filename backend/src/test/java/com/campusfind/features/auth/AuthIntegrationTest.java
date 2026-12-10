package com.campusfind.features.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.campusfind.domain.auth.UserRole;
import com.campusfind.domain.auth.UserStatus;
import com.campusfind.infrastructure.email.EmailService;
import com.campusfind.infrastructure.persistence.entity.UserEntity;
import com.campusfind.infrastructure.persistence.repository.EmailVerificationTokenRepository;
import com.campusfind.infrastructure.persistence.repository.UserRepository;
import com.campusfind.infrastructure.security.JwtTokenService;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.SpyBean;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailVerificationTokenRepository tokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenService jwtTokenService;

    @SpyBean
    private EmailService emailService;

    @BeforeEach
    void cleanDatabase() {
        tokenRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Nested
    @DisplayName("University Account Registration Tests")
    class RegistrationTests {

        @Test
        @DisplayName("Valid @uom.lk email registration succeeds without email verification and assigns STUDENT role")
        void validUomRegistrationSucceeds() throws Exception {
            String payload = objectMapper.writeValueAsString(Map.of(
                    "email", "220313M@uom.lk",
                    "password", "SecureP@ss123",
                    "fullName", "Praveen Eric"
            ));

            mockMvc.perform(post("/api/v1/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(payload))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.message").value("Registration successful. You may now log in with your @uom.lk account."));

            UserEntity savedUser = userRepository.findByEmail("220313m@uom.lk").orElseThrow();
            assertThat(savedUser.getFullName()).isEqualTo("Praveen Eric");
            assertThat(savedUser.getRole()).isEqualTo(UserRole.STUDENT);
            assertThat(savedUser.getStatus()).isEqualTo(UserStatus.ACTIVE);
            assertThat(savedUser.isEmailVerified()).isFalse();
            assertThat(passwordEncoder.matches("SecureP@ss123", savedUser.getPasswordHash())).isTrue();
            assertThat(savedUser.getPasswordHash()).doesNotContain("SecureP@ss123"); // Not stored in plaintext

            // Ensure no verification tokens or verification emails are generated
            assertThat(tokenRepository.count()).isZero();
            verifyNoInteractions(emailService);
        }

        @Test
        @DisplayName("Accepts valid @uom.lk addresses such as student@uom.lk, eric@uom.lk, and student123@uom.lk")
        void validUomFormatsAccepted() throws Exception {
            for (String email : new String[] {"student@uom.lk", "eric@uom.lk", "student123@uom.lk"}) {
                String payload = objectMapper.writeValueAsString(Map.of(
                        "email", email,
                        "password", "SecureP@ss123",
                        "fullName", "Test Student"
                ));

                mockMvc.perform(post("/api/v1/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(payload))
                        .andExpect(status().isCreated());
            }

            verifyNoInteractions(emailService);
        }

        @Test
        @DisplayName("External domains like @gmail.com and @yahoo.com are strictly rejected")
        void externalDomainRejected() throws Exception {
            for (String email : new String[] {"student@gmail.com", "student@yahoo.com"}) {
                String payload = objectMapper.writeValueAsString(Map.of(
                        "email", email,
                        "password", "SecureP@ss123",
                        "fullName", "Fake Student"
                ));

                mockMvc.perform(post("/api/v1/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(payload))
                        .andExpect(status().isBadRequest())
                        .andExpect(jsonPath("$.message").value("Only University of Moratuwa email addresses (@uom.lk) are allowed."));
            }
        }

        @Test
        @DisplayName("Subdomains like @eng.uom.lk and @student.uom.lk are strictly rejected")
        void subdomainRejected() throws Exception {
            for (String email : new String[] {"student@eng.uom.lk", "student@student.uom.lk"}) {
                String payload = objectMapper.writeValueAsString(Map.of(
                        "email", email,
                        "password", "SecureP@ss123",
                        "fullName", "Subdomain User"
                ));

                mockMvc.perform(post("/api/v1/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(payload))
                        .andExpect(status().isBadRequest())
                        .andExpect(jsonPath("$.message").value("Only University of Moratuwa email addresses (@uom.lk) are allowed."));
            }
        }

        @Test
        @DisplayName("Lookalike and malformed emails like @uom.lk.example.com, @uom.lk.com, or invalid syntax are rejected")
        void lookalikeAndMalformedDomainRejected() throws Exception {
            for (String email : new String[] {
                    "student@uom.lk.example.com",
                    "student@uom.lk.com",
                    "invalid-email",
                    "@uom.lk",
                    "student@@uom.lk"
            }) {
                String payload = objectMapper.writeValueAsString(Map.of(
                        "email", email,
                        "password", "SecureP@ss123",
                        "fullName", "Lookalike User"
                ));

                mockMvc.perform(post("/api/v1/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(payload))
                        .andExpect(status().isBadRequest());
            }
        }

        @Test
        @DisplayName("Duplicate email registration returns 409 Conflict")
        void duplicateEmailRejected() throws Exception {
            UserEntity existingUser = new UserEntity("student@uom.lk", passwordEncoder.encode("Secret1234"), "Existing Student", UserRole.STUDENT);
            userRepository.save(existingUser);

            String payload = objectMapper.writeValueAsString(Map.of(
                    "email", "STUDENT@uom.lk", // case variation
                    "password", "NewPassword123",
                    "fullName", "Duplicate Attempt"
            ));

            mockMvc.perform(post("/api/v1/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(payload))
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.message").value("An account with this email address is already registered."));
        }
    }

    @Nested
    @DisplayName("Login & JWT Authentication Tests")
    class LoginTests {

        @Test
        @DisplayName("Registered @uom.lk user logs in immediately without email verification and receives JWT")
        void registeredUserLoginsWithoutEmailVerification() throws Exception {
            String regPayload = objectMapper.writeValueAsString(Map.of(
                    "email", "eric@uom.lk",
                    "password", "Password123",
                    "fullName", "Eric Student"
            ));

            mockMvc.perform(post("/api/v1/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(regPayload))
                    .andExpect(status().isCreated());

            String loginPayload = objectMapper.writeValueAsString(Map.of(
                    "email", "ERIC@uom.lk",
                    "password", "Password123"
            ));

            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(loginPayload))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.accessToken").isNotEmpty())
                    .andExpect(jsonPath("$.tokenType").value("Bearer"))
                    .andExpect(jsonPath("$.user.email").value("eric@uom.lk"))
                    .andExpect(jsonPath("$.user.role").value("STUDENT"));

            verifyNoInteractions(emailService);
        }

        @Test
        @DisplayName("Non-@uom.lk email is rejected on login with 400 Bad Request")
        void invalidDomainRejectedOnLogin() throws Exception {
            String payload = objectMapper.writeValueAsString(Map.of(
                    "email", "user123@gmail.com",
                    "password", "Password123"
            ));

            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(payload))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.message").value("Only University of Moratuwa email addresses (@uom.lk) are allowed."));
        }

        @Test
        @DisplayName("Suspended user login is still rejected with 403 Forbidden")
        void suspendedUserLoginForbidden() throws Exception {
            UserEntity user = new UserEntity("suspended@uom.lk", passwordEncoder.encode("Password123"), "Suspended Student", UserRole.STUDENT);
            user.setStatus(UserStatus.SUSPENDED);
            userRepository.save(user);

            String payload = objectMapper.writeValueAsString(Map.of(
                    "email", "suspended@uom.lk",
                    "password", "Password123"
            ));

            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(payload))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("Invalid password returns 401 Unauthorized")
        void invalidPasswordUnauthorized() throws Exception {
            UserEntity user = new UserEntity("active@uom.lk", passwordEncoder.encode("CorrectPassword"), "Student", UserRole.STUDENT);
            userRepository.save(user);

            String payload = objectMapper.writeValueAsString(Map.of(
                    "email", "active@uom.lk",
                    "password", "WrongPassword"
            ));

            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(payload))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.message").value("Invalid email or password."));
        }
    }

    @Nested
    @DisplayName("Role-Based Access Control (RBAC) Tests")
    class RbacTests {

        @Test
        @DisplayName("STUDENT can access /auth/me but cannot access officer or admin endpoints")
        void studentRoleRestrictions() throws Exception {
            UserEntity student = new UserEntity("student1@uom.lk", passwordEncoder.encode("Pass123"), "Student One", UserRole.STUDENT);
            userRepository.save(student);

            String token = jwtTokenService.generateToken(student);

            // Access own profile -> OK
            mockMvc.perform(get("/api/v1/auth/me")
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.email").value("student1@uom.lk"))
                    .andExpect(jsonPath("$.role").value("STUDENT"));

            // Access officer endpoint -> Forbidden 403
            mockMvc.perform(get("/api/v1/auth/officer-only")
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isForbidden());

            // Access admin endpoint -> Forbidden 403
            mockMvc.perform(get("/api/v1/auth/admin-only")
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("SECURITY_OFFICER can access officer-only but cannot access admin-only endpoint")
        void officerRoleRestrictions() throws Exception {
            UserEntity officer = new UserEntity("officer@uom.lk", passwordEncoder.encode("Pass123"), "Officer Silva", UserRole.SECURITY_OFFICER);
            userRepository.save(officer);

            String token = jwtTokenService.generateToken(officer);

            // Access officer endpoint -> OK
            mockMvc.perform(get("/api/v1/auth/officer-only")
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("Authorized for Security Officer"));

            // Access admin endpoint -> Forbidden 403
            mockMvc.perform(get("/api/v1/auth/admin-only")
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("SUPER_ADMIN can access admin-only endpoint")
        void superAdminAccess() throws Exception {
            UserEntity admin = new UserEntity("admin@uom.lk", passwordEncoder.encode("Pass123"), "Admin Perera", UserRole.SUPER_ADMIN);
            userRepository.save(admin);

            String token = jwtTokenService.generateToken(admin);

            mockMvc.perform(get("/api/v1/auth/admin-only")
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("Authorized for Super Admin"));
        }

        @Test
        @DisplayName("Unauthenticated request to protected endpoint returns 401 Unauthorized")
        void unauthenticatedRequestUnauthorized() throws Exception {
            mockMvc.perform(get("/api/v1/auth/me"))
                    .andExpect(status().isUnauthorized());
        }
    }
}
