package com.campusfind.infrastructure.storage;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.campusfind.domain.auth.UserRole;
import com.campusfind.infrastructure.persistence.entity.UserEntity;
import com.campusfind.infrastructure.persistence.repository.UserRepository;
import com.campusfind.infrastructure.security.JwtTokenService;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
class LocalStorageControllerIntegrationTest {

    private static final String TEST_BUCKET = "test-bucket";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private StorageService storageService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenService jwtTokenService;

    private String uploadedPath;

    @AfterEach
    void cleanup() {
        if (uploadedPath != null) {
            storageService.delete(TEST_BUCKET, uploadedPath);
            uploadedPath = null;
        }
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("GET lost-reports image succeeds without auth header and serves image/webp")
    void getLostReportImage_succeeds() throws Exception {
        byte[] sampleWebp = "RIFFsample-webp-bytes".getBytes(StandardCharsets.UTF_8);
        String entityId = UUID.randomUUID().toString();
        String filename = UUID.randomUUID() + ".webp";
        uploadedPath = "lost-reports/" + entityId + "/" + filename;

        StoredFile stored = storageService.upload(TEST_BUCKET, uploadedPath, sampleWebp, "image/webp");

        mockMvc.perform(get(stored.publicUrl()))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/webp"))
                .andExpect(header().string("Cache-Control", org.hamcrest.Matchers.containsString("max-age=3600")))
                .andExpect(content().bytes(sampleWebp));
    }

    @Test
    @DisplayName("GET items image succeeds without auth header and serves image/png")
    void getFoundItemImage_succeeds() throws Exception {
        byte[] samplePng = new byte[] {(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A};
        String entityId = UUID.randomUUID().toString();
        String filename = UUID.randomUUID() + ".png";
        uploadedPath = "items/" + entityId + "/" + filename;

        StoredFile stored = storageService.upload(TEST_BUCKET, uploadedPath, samplePng, "image/png");

        mockMvc.perform(get(stored.publicUrl()))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(content().bytes(samplePng));
    }

    @Test
    @DisplayName("GET claims folder via storage endpoint is strictly blocked for unauthenticated and authenticated callers")
    void getClaimEvidenceViaStorage_isRejected() throws Exception {
        byte[] sampleJpg = "claim-evidence-secret".getBytes(StandardCharsets.UTF_8);
        String entityId = UUID.randomUUID().toString();
        String filename = UUID.randomUUID() + ".jpg";
        uploadedPath = "claims/" + entityId + "/" + filename;

        StoredFile stored = storageService.upload(TEST_BUCKET, uploadedPath, sampleJpg, "image/jpeg");

        // Unauthenticated request blocked by SecurityConfig
        mockMvc.perform(get(stored.publicUrl()))
                .andExpect(status().isUnauthorized());

        // Even an authenticated Security Officer cannot fetch claims/** via LocalStorageController
        UserEntity officer = new UserEntity(
                "officer.storage.test@uom.lk",
                passwordEncoder.encode("Password123!"),
                "Officer Test",
                UserRole.SECURITY_OFFICER);
        officer.setEmailVerified(true);
        officer = userRepository.save(officer);

        String officerToken = jwtTokenService.generateToken(officer);

        mockMvc.perform(get(stored.publicUrl())
                        .header("Authorization", "Bearer " + officerToken))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET missing file or wrong bucket returns 404")
    void getMissingOrWrongBucket_returnsNotFound() throws Exception {
        String entityId = UUID.randomUUID().toString();

        mockMvc.perform(get("/api/v1/storage/{bucket}/lost-reports/{id}/{file}",
                        TEST_BUCKET, entityId, "missing.jpg"))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/storage/{bucket}/lost-reports/{id}/{file}",
                        "other-bucket", entityId, "missing.jpg"))
                .andExpect(status().isNotFound());
    }
}
