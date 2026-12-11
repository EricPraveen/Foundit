package com.campusfind.features.matching;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.campusfind.domain.auth.UserRole;
import com.campusfind.domain.matching.MatchSource;
import com.campusfind.domain.matching.MatchStatus;
import com.campusfind.domain.notification.NotificationEntityType;
import com.campusfind.domain.notification.NotificationType;
import com.campusfind.features.claim.dto.ApproveClaimRequest;
import com.campusfind.features.collection.dto.ConfirmCollectionRequest;
import com.campusfind.features.item.dto.ConfirmHandoverRequest;
import com.campusfind.features.item.dto.CreateFoundItemRequest;
import com.campusfind.features.lostreport.dto.CancelLostReportRequest;
import com.campusfind.features.lostreport.dto.CreateLostReportRequest;
import com.campusfind.features.matching.dto.CreateManualMatchRequest;
import com.campusfind.infrastructure.persistence.entity.CategoryEntity;
import com.campusfind.infrastructure.persistence.entity.ItemMatchEntity;
import com.campusfind.infrastructure.persistence.entity.LocationEntity;
import com.campusfind.infrastructure.persistence.entity.NotificationEntity;
import com.campusfind.infrastructure.persistence.entity.SecurityOfficeEntity;
import com.campusfind.infrastructure.persistence.entity.SecurityOfficerProfileEntity;
import com.campusfind.infrastructure.persistence.entity.UserEntity;
import com.campusfind.infrastructure.persistence.repository.CategoryRepository;
import com.campusfind.infrastructure.persistence.repository.ClaimEvidenceRepository;
import com.campusfind.infrastructure.persistence.repository.ClaimRepository;
import com.campusfind.infrastructure.persistence.repository.FoundItemHandoverLogRepository;
import com.campusfind.infrastructure.persistence.repository.FoundItemRepository;
import com.campusfind.infrastructure.persistence.repository.ItemCollectionLogRepository;
import com.campusfind.infrastructure.persistence.repository.ItemMatchRepository;
import com.campusfind.infrastructure.persistence.repository.LocationRepository;
import com.campusfind.infrastructure.persistence.repository.LostReportAuditLogRepository;
import com.campusfind.infrastructure.persistence.repository.LostReportRepository;
import com.campusfind.infrastructure.persistence.repository.NotificationEmailDeliveryRepository;
import com.campusfind.infrastructure.persistence.repository.NotificationRepository;
import com.campusfind.infrastructure.persistence.repository.ReputationTransactionRepository;
import com.campusfind.infrastructure.persistence.repository.SecurityOfficeRepository;
import com.campusfind.infrastructure.persistence.repository.SecurityOfficerProfileRepository;
import com.campusfind.infrastructure.persistence.repository.UserRepository;
import com.campusfind.infrastructure.security.JwtTokenService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
class ManualMatchingIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private SecurityOfficeRepository officeRepository;
    @Autowired private SecurityOfficerProfileRepository officerProfileRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private LocationRepository locationRepository;
    @Autowired private LostReportRepository lostReportRepository;
    @Autowired private LostReportAuditLogRepository lostReportAuditLogRepository;
    @Autowired private FoundItemRepository foundItemRepository;
    @Autowired private FoundItemHandoverLogRepository handoverLogRepository;
    @Autowired private ItemMatchRepository itemMatchRepository;
    @Autowired private ClaimEvidenceRepository claimEvidenceRepository;
    @Autowired private ClaimRepository claimRepository;
    @Autowired private ItemCollectionLogRepository collectionLogRepository;
    @Autowired private ReputationTransactionRepository reputationTransactionRepository;
    @Autowired private NotificationEmailDeliveryRepository emailDeliveryRepository;
    @Autowired private NotificationRepository notificationRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtTokenService jwtTokenService;

    private UserEntity ownerA;
    private UserEntity finderB;
    private UserEntity otherStudentC;
    private UserEntity officer;
    private String ownerAToken;
    private String finderBToken;
    private String otherStudentCToken;
    private String officerToken;

    private CategoryEntity electronicsCategory;
    private LocationEntity libraryLocation;
    private SecurityOfficeEntity securityOffice;

    @BeforeEach
    void setUp() {
        cleanAll();

        ownerA = new UserEntity("person.a@uom.lk", passwordEncoder.encode("Password123!"), "Person A Owner", UserRole.STUDENT);
        ownerA.setEmailVerified(true);
        ownerA.setPhoneNumber("+94771112222");
        userRepository.save(ownerA);
        ownerAToken = jwtTokenService.generateToken(ownerA);

        finderB = new UserEntity("person.b@uom.lk", passwordEncoder.encode("Password123!"), "Person B Finder", UserRole.STUDENT);
        finderB.setEmailVerified(true);
        finderB.setPhoneNumber("+94773334444");
        userRepository.save(finderB);
        finderBToken = jwtTokenService.generateToken(finderB);

        otherStudentC = new UserEntity("student.c@uom.lk", passwordEncoder.encode("Password123!"), "Student C", UserRole.STUDENT);
        otherStudentC.setEmailVerified(true);
        userRepository.save(otherStudentC);
        otherStudentCToken = jwtTokenService.generateToken(otherStudentC);

        officer = new UserEntity("officer.manual@uom.lk", passwordEncoder.encode("Password123!"), "Duty Officer", UserRole.SECURITY_OFFICER);
        officer.setEmailVerified(true);
        userRepository.save(officer);
        officerToken = jwtTokenService.generateToken(officer);

        securityOffice = officeRepository.save(new SecurityOfficeEntity(
                "Central Security Desk", "Admin Block Ground Floor", "security@uom.lk", "+94112650000", "24/7"));
        officerProfileRepository.save(new SecurityOfficerProfileEntity(officer.getId(), securityOffice, "SEC-M1"));

        electronicsCategory = categoryRepository.save(new CategoryEntity("Electronics", "Devices and audio gear", true));
        libraryLocation = locationRepository.save(new LocationEntity("University Library", "Main Library", "Central", true));
    }

    @AfterEach
    void tearDown() {
        cleanAll();
    }

    private void cleanAll() {
        collectionLogRepository.deleteAll();
        claimEvidenceRepository.deleteAll();
        claimRepository.deleteAll();
        itemMatchRepository.deleteAll();
        handoverLogRepository.deleteAll();
        reputationTransactionRepository.deleteAll();
        emailDeliveryRepository.deleteAll();
        notificationRepository.deleteAll();
        lostReportAuditLogRepository.deleteAll();
        foundItemRepository.deleteAll();
        lostReportRepository.deleteAll();
        officerProfileRepository.deleteAll();
        userRepository.deleteAll();
        categoryRepository.deleteAll();
        locationRepository.deleteAll();
        officeRepository.deleteAll();
    }

    @Test
    @DisplayName("Complete secure manual A-to-B workflow: report -> manual link -> deferred notification -> handover -> notify -> claim -> collect")
    void fullManualMatchingAndHandoverWorkflow() throws Exception {
        // 1. Person A submits private Lost Report
        CreateLostReportRequest lostReq = new CreateLostReportRequest(
                "Wireless Headphones",
                "Lost around reading hall area",
                "Small scratch near left hinge and red dot sticker",
                electronicsCategory.getId(),
                libraryLocation.getId(),
                "Second floor reading room table 4",
                Instant.now().minus(6, ChronoUnit.HOURS),
                securityOffice.getId()
        );

        String lostBody = mockMvc.perform(post("/api/v1/lost-reports")
                        .header("Authorization", "Bearer " + ownerAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(lostReq)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        UUID lostReportId = UUID.fromString(objectMapper.readTree(lostBody).get("id").asText());

        // 2. Person B browses anonymized Lost Reports without seeing A's private details
        mockMvc.perform(get("/api/v1/lost-reports/public")
                        .header("Authorization", "Bearer " + finderBToken)
                        .param("query", "Wireless"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].title").value("Wireless Headphones"))
                .andExpect(jsonPath("$.content[0].student").doesNotExist())
                .andExpect(jsonPath("$.content[0].distinctiveFeatures").doesNotExist())
                .andExpect(jsonPath("$.content[0].specificLocation").doesNotExist());

        // 3. Person B submits Found Item report (using non-overlapping text to verify manual matching works without AI/keywords)
        CreateFoundItemRequest foundReq = new CreateFoundItemRequest(
                "Audio Headset",
                "Discovered beside study chairs inside reading wing",
                electronicsCategory.getId(),
                libraryLocation.getId(),
                "Reading hall corner desk",
                Instant.now().minus(2, ChronoUnit.HOURS),
                securityOffice.getId()
        );

        String foundBody = mockMvc.perform(post("/api/v1/found-items")
                        .header("Authorization", "Bearer " + finderBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(foundReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.handoverStatus").value("PENDING"))
                .andExpect(jsonPath("$.availabilityStatus").value("UNAVAILABLE"))
                .andReturn().getResponse().getContentAsString();
        UUID foundItemId = UUID.fromString(objectMapper.readTree(foundBody).get("id").asText());

        // 4. Person B manually links their Found Item to A's Lost Report ("I Found Something Similar")
        CreateManualMatchRequest manualReq = new CreateManualMatchRequest(lostReportId, foundItemId);
        String manualMatchBody = mockMvc.perform(post("/api/v1/matches/manual")
                        .header("Authorization", "Bearer " + finderBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(manualReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.lostReportId").value(lostReportId.toString()))
                .andExpect(jsonPath("$.foundItemId").value(foundItemId.toString()))
                .andExpect(jsonPath("$.matchSource").value("MANUAL"))
                .andExpect(jsonPath("$.matchStatus").value("AWAITING_HANDOVER"))
                .andExpect(jsonPath("$.verifiedByHandoverAt").isEmpty())
                .andReturn().getResponse().getContentAsString();
        UUID matchId = UUID.fromString(objectMapper.readTree(manualMatchBody).get("matchId").asText());

        // B sees linked match safely in My Found Reports without A's PII
        mockMvc.perform(get("/api/v1/found-items/me")
                        .header("Authorization", "Bearer " + finderBToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].linkedMatches[0].matchId").value(matchId.toString()))
                .andExpect(jsonPath("$.content[0].linkedMatches[0].matchStatus").value("AWAITING_HANDOVER"))
                .andExpect(jsonPath("$.content[0].linkedMatches[0].lostReportTitle").value("Wireless Headphones"));

        // 5. BEFORE HANDOVER: Person A must NOT see unverified match or receive notifications
        mockMvc.perform(get("/api/v1/matches")
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));

        mockMvc.perform(get("/api/v1/matches/{matchId}", matchId)
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/lost-reports")
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].matchCount").value(0));

        List<NotificationEntity> beforeHandoverNotifs = notificationRepository
                .findByRecipientIdOrderByCreatedAtDesc(ownerA.getId(), org.springframework.data.domain.Pageable.unpaged())
                .getContent();
        assertThat(beforeHandoverNotifs.stream()
                .filter(n -> n.getNotificationType() == NotificationType.POTENTIAL_MATCH_FOUND))
                .isEmpty();

        // Students cannot browse Found Items or inspect B's Found Item
        mockMvc.perform(get("/api/v1/found-items")
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/found-items/{id}", foundItemId)
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isForbidden());

        // Officer sees the pending handover item with safe manual match context
        mockMvc.perform(get("/api/v1/officer/found-items/pending-handover")
                        .header("Authorization", "Bearer " + officerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].linkedMatches[0].matchStatus").value("AWAITING_HANDOVER"));

        // 6. Security Officer confirms physical handover -> AVAILABLE + manual match verified + Owner notified ONCE
        ConfirmHandoverRequest handoverReq = new ConfirmHandoverRequest("Received audio headset at desk");
        mockMvc.perform(post("/api/v1/officer/found-items/{id}/confirm-handover", foundItemId)
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(handoverReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.handoverStatus").value("CONFIRMED"))
                .andExpect(jsonPath("$.availabilityStatus").value("AVAILABLE"))
                .andExpect(jsonPath("$.linkedMatches[0].matchStatus").value("READY_FOR_OWNER_REVIEW"));

        ItemMatchEntity verifiedMatch = itemMatchRepository.findById(matchId).orElseThrow();
        assertThat(verifiedMatch.getMatchSource()).isEqualTo(MatchSource.MANUAL);
        assertThat(verifiedMatch.getMatchStatus()).isEqualTo(MatchStatus.READY_FOR_OWNER_REVIEW);
        assertThat(verifiedMatch.getVerifiedByHandoverAt()).isNotNull();
        assertThat(verifiedMatch.getNotifiedAt()).isNotNull();

        // Person A receives exactly ONE POTENTIAL_MATCH_FOUND notification pointing to MATCH entity
        List<NotificationEntity> ownerNotifsAfter = notificationRepository
                .findByRecipientIdOrderByCreatedAtDesc(ownerA.getId(), org.springframework.data.domain.Pageable.unpaged())
                .getContent();
        List<NotificationEntity> matchNotifs = ownerNotifsAfter.stream()
                .filter(n -> n.getNotificationType() == NotificationType.POTENTIAL_MATCH_FOUND)
                .toList();
        assertThat(matchNotifs).hasSize(1);
        assertThat(matchNotifs.get(0).getRelatedEntityType()).isEqualTo(NotificationEntityType.MATCH);
        assertThat(matchNotifs.get(0).getRelatedEntityId()).isEqualTo(matchId);
        assertThat(matchNotifs.get(0).getMessage()).doesNotContain("Person B");
        assertThat(matchNotifs.get(0).getMessage()).doesNotContain("person.b@uom.lk");

        // Unrelated student C receives 0 notifications & cannot view A's match
        assertThat(notificationRepository
                .findByRecipientIdOrderByCreatedAtDesc(otherStudentC.getId(), org.springframework.data.domain.Pageable.unpaged())
                .getContent()).isEmpty();
        mockMvc.perform(get("/api/v1/matches/{matchId}", matchId)
                        .header("Authorization", "Bearer " + otherStudentCToken))
                .andExpect(status().isNotFound());

        // Calling GET /api/v1/matches twice preserves single match & avoids duplicate notifications
        mockMvc.perform(get("/api/v1/matches")
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].id").value(matchId.toString()))
                .andExpect(jsonPath("$.content[0].matchSource").value("MANUAL"))
                .andExpect(jsonPath("$.content[0].status").value("POTENTIAL_MATCH"))
                .andExpect(jsonPath("$.content[0].canClaim").value(true))
                .andExpect(jsonPath("$.content[0].matchedItem.title").value("Audio Headset"))
                .andExpect(jsonPath("$.content[0].matchedItem.finderName").doesNotExist());

        long notifCountAfterRequery = notificationRepository
                .findByRecipientIdOrderByCreatedAtDesc(ownerA.getId(), org.springframework.data.domain.Pageable.unpaged())
                .getContent().stream()
                .filter(n -> n.getNotificationType() == NotificationType.POTENTIAL_MATCH_FOUND)
                .count();
        assertThat(notifCountAfterRequery).isEqualTo(1);

        // 7. Person A submits ownership claim from the potential match
        MockMultipartFile studentIdCard = new MockMultipartFile("studentIdCard", "id.jpg", "image/jpeg", "id-bytes".getBytes());
        MockMultipartFile ownershipProof = new MockMultipartFile("ownershipProof", "receipt.jpg", "image/jpeg", "receipt-bytes".getBytes());

        String claimBody = mockMvc.perform(multipart("/api/v1/matches/{matchId}/claims", matchId)
                        .file(studentIdCard)
                        .file(ownershipProof)
                        .param("indexNumber", "210456T")
                        .param("ownershipDescription", "Red sticker inside headband and small scratch on left cup")
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn().getResponse().getContentAsString();
        UUID claimId = UUID.fromString(objectMapper.readTree(claimBody).get("id").asText());

        assertThat(itemMatchRepository.findById(matchId).orElseThrow().getMatchStatus())
                .isEqualTo(MatchStatus.CLAIM_SUBMITTED);

        // 8. Officer approves claim -> CLAIM_APPROVED & item CLAIM_PENDING (not yet RETURNED)
        mockMvc.perform(post("/api/v1/officer/claims/{claimId}/approve", claimId)
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ApproveClaimRequest("Verified matching marks"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        assertThat(itemMatchRepository.findById(matchId).orElseThrow().getMatchStatus())
                .isEqualTo(MatchStatus.CLAIM_APPROVED);
        assertThat(foundItemRepository.findById(foundItemId).orElseThrow().getAvailabilityStatus().name())
                .isEqualTo("CLAIM_PENDING");

        // 9. Officer confirms physical collection -> claim COMPLETED, item RETURNED, match COMPLETED
        mockMvc.perform(post("/api/v1/officer/claims/{claimId}/confirm-collection", claimId)
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ConfirmCollectionRequest("Collected in person", lostReportId))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.claimStatus").value("COMPLETED"))
                .andExpect(jsonPath("$.itemAvailabilityStatus").value("RETURNED"))
                .andExpect(jsonPath("$.lostReportStatus").value("RECOVERED"));

        assertThat(itemMatchRepository.findById(matchId).orElseThrow().getMatchStatus())
                .isEqualTo(MatchStatus.COMPLETED);
        mockMvc.perform(get("/api/v1/matches/{matchId}", matchId)
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ITEM_COLLECTED"))
                .andExpect(jsonPath("$.canClaim").value(false));
    }

    @Test
    @DisplayName("Manual matching rejects unauthorized ownership, duplicates, self-matching, and ineligible reports")
    void manualMatchingSecurityAndValidationGuards() throws Exception {
        // Owner A creates an active lost report
        String lostBody = mockMvc.perform(post("/api/v1/lost-reports")
                        .header("Authorization", "Bearer " + ownerAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateLostReportRequest(
                                "Blue Backpack",
                                "Lost near cafeteria",
                                "Keychain attached",
                                electronicsCategory.getId(),
                                libraryLocation.getId(),
                                "Table 2",
                                Instant.now().minus(5, ChronoUnit.HOURS),
                                securityOffice.getId()
                        ))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        UUID lostReportId = UUID.fromString(objectMapper.readTree(lostBody).get("id").asText());

        // Owner A creates a Found Item too (cannot self-match A's Found Item to A's Lost Report)
        String ownFoundBody = mockMvc.perform(post("/api/v1/found-items")
                        .header("Authorization", "Bearer " + ownerAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateFoundItemRequest(
                                "Own Found Bag",
                                "Testing self-match guard",
                                electronicsCategory.getId(),
                                libraryLocation.getId(),
                                "Desk",
                                Instant.now().minus(1, ChronoUnit.HOURS),
                                securityOffice.getId()
                        ))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        UUID ownerFoundId = UUID.fromString(objectMapper.readTree(ownFoundBody).get("id").asText());

        mockMvc.perform(post("/api/v1/matches/manual")
                        .header("Authorization", "Bearer " + ownerAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateManualMatchRequest(lostReportId, ownerFoundId))))
                .andExpect(status().isBadRequest());

        // Student B creates a Found Item via atomic linkedLostReportId
        String linkedFoundBody = mockMvc.perform(post("/api/v1/found-items")
                        .header("Authorization", "Bearer " + finderBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateFoundItemRequest(
                                "Blue Campus Bag",
                                "Left beside vending machines",
                                electronicsCategory.getId(),
                                libraryLocation.getId(),
                                "Bench",
                                Instant.now().minus(1, ChronoUnit.HOURS),
                                securityOffice.getId(),
                                lostReportId
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.linkedMatches[0].lostReportId").value(lostReportId.toString()))
                .andExpect(jsonPath("$.linkedMatches[0].matchStatus").value("AWAITING_HANDOVER"))
                .andReturn().getResponse().getContentAsString();
        JsonNode linkedNode = objectMapper.readTree(linkedFoundBody);
        UUID finderBFoundId = UUID.fromString(linkedNode.get("id").asText());

        // Duplicate match link rejected (409)
        mockMvc.perform(post("/api/v1/matches/manual")
                        .header("Authorization", "Bearer " + finderBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateManualMatchRequest(lostReportId, finderBFoundId))))
                .andExpect(status().isConflict());

        // Student C cannot link Student B's Found Item (403)
        mockMvc.perform(post("/api/v1/matches/manual")
                        .header("Authorization", "Bearer " + otherStudentCToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateManualMatchRequest(lostReportId, finderBFoundId))))
                .andExpect(status().isForbidden());

        // Cancelling B's Found Report cancels the AWAITING_HANDOVER match
        mockMvc.perform(post("/api/v1/found-items/{id}/cancel", finderBFoundId)
                        .header("Authorization", "Bearer " + finderBToken))
                .andExpect(status().isOk());

        UUID cancelledMatchId = UUID.fromString(linkedNode.get("linkedMatches").get(0).get("matchId").asText());
        assertThat(itemMatchRepository.findById(cancelledMatchId).orElseThrow().getMatchStatus())
                .isEqualTo(MatchStatus.CANCELLED);

        // Cancelled Lost Report cannot be linked
        mockMvc.perform(post("/api/v1/lost-reports/{id}/cancel", lostReportId)
                        .header("Authorization", "Bearer " + ownerAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CancelLostReportRequest("Found my bag already"))))
                .andExpect(status().isOk());

        String secondFoundBody = mockMvc.perform(post("/api/v1/found-items")
                        .header("Authorization", "Bearer " + finderBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateFoundItemRequest(
                                "Another Bag",
                                "Found by entrance",
                                electronicsCategory.getId(),
                                libraryLocation.getId(),
                                "Entrance",
                                Instant.now().minus(1, ChronoUnit.HOURS),
                                securityOffice.getId()
                        ))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        UUID secondFoundId = UUID.fromString(objectMapper.readTree(secondFoundBody).get("id").asText());

        mockMvc.perform(post("/api/v1/matches/manual")
                        .header("Authorization", "Bearer " + finderBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateManualMatchRequest(lostReportId, secondFoundId))))
                .andExpect(status().isConflict());
    }
}
