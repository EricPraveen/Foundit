package com.campusfind.features.matching;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.campusfind.domain.auth.UserRole;
import com.campusfind.domain.notification.NotificationEntityType;
import com.campusfind.domain.notification.NotificationType;
import com.campusfind.features.claim.dto.ApproveClaimRequest;
import com.campusfind.features.collection.dto.ConfirmCollectionRequest;
import com.campusfind.features.item.dto.ConfirmHandoverRequest;
import com.campusfind.features.item.dto.CreateFoundItemRequest;
import com.campusfind.features.lostreport.dto.CreateLostReportRequest;
import com.campusfind.infrastructure.persistence.entity.CategoryEntity;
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
class PublicLostReportAndMatchingIntegrationTest {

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

    private UserEntity finder;
    private UserEntity owner;
    private UserEntity otherStudent;
    private UserEntity officer;
    private String finderToken;
    private String ownerToken;
    private String otherStudentToken;
    private String officerToken;

    private CategoryEntity electronicsCategory;
    private CategoryEntity keysCategory;
    private LocationEntity libraryLocation;
    private LocationEntity canteenLocation;
    private SecurityOfficeEntity office;

    @BeforeEach
    void setUp() {
        tearDown();

        finder = new UserEntity("finder@uom.lk", passwordEncoder.encode("Pass1234!"), "Finder One", UserRole.STUDENT);
        finder.setEmailVerified(true);
        userRepository.save(finder);
        finderToken = jwtTokenService.generateToken(finder);

        owner = new UserEntity("owner@uom.lk", passwordEncoder.encode("Pass1234!"), "Owner Student", UserRole.STUDENT);
        owner.setEmailVerified(true);
        owner.setPhoneNumber("+94771112222");
        userRepository.save(owner);
        ownerToken = jwtTokenService.generateToken(owner);

        otherStudent = new UserEntity("other@uom.lk", passwordEncoder.encode("Pass1234!"), "Other Student", UserRole.STUDENT);
        otherStudent.setEmailVerified(true);
        userRepository.save(otherStudent);
        otherStudentToken = jwtTokenService.generateToken(otherStudent);

        office = new SecurityOfficeEntity("Central Security Desk", "Main Gate", "sec@uom.lk", "+94112650001", "24/7");
        officeRepository.save(office);

        officer = new UserEntity("officer@uom.lk", passwordEncoder.encode("Pass1234!"), "Officer Silva", UserRole.SECURITY_OFFICER);
        officer.setEmailVerified(true);
        userRepository.save(officer);
        officerProfileRepository.save(new SecurityOfficerProfileEntity(officer.getId(), office, "SEC-10"));
        officerToken = jwtTokenService.generateToken(officer);

        electronicsCategory = new CategoryEntity("Electronics", "Phones and laptops", true);
        categoryRepository.save(electronicsCategory);
        keysCategory = new CategoryEntity("Keys & Cards", "Keys and cards", true);
        categoryRepository.save(keysCategory);

        libraryLocation = new LocationEntity("Main Library", "Reading Building", "Academic", true);
        locationRepository.save(libraryLocation);
        canteenLocation = new LocationEntity("Goda Canteen", "Dining Hall", "Student", true);
        locationRepository.save(canteenLocation);
    }

    @AfterEach
    void tearDown() {
        emailDeliveryRepository.deleteAll();
        notificationRepository.deleteAll();
        collectionLogRepository.deleteAll();
        reputationTransactionRepository.deleteAll();
        claimEvidenceRepository.deleteAll();
        claimRepository.deleteAll();
        itemMatchRepository.deleteAll();
        handoverLogRepository.deleteAll();
        foundItemRepository.deleteAll();
        lostReportAuditLogRepository.deleteAll();
        lostReportRepository.deleteAll();
        officerProfileRepository.deleteAll();
        userRepository.deleteAll();
        officeRepository.deleteAll();
        categoryRepository.deleteAll();
        locationRepository.deleteAll();
    }

    @Test
    @DisplayName("Browse Lost Items exposes anonymized reports and strictly hides student identity, contact, distinctiveFeatures, and cancelled reports")
    void testPublicLostItemsDiscovery_AnonymizedAndFilterable() throws Exception {
        CreateLostReportRequest activeReq = new CreateLostReportRequest(
                "Silver Sony Headphones",
                "Wireless noise cancelling headphones in matte black case",
                "Tiny scratch inside left earcup, sticker on headband",
                electronicsCategory.getId(),
                libraryLocation.getId(),
                "Silent Reading Room Desk 9",
                Instant.now().minus(12, ChronoUnit.HOURS),
                office.getId()
        );

        String createdJson = mockMvc.perform(post("/api/v1/lost-reports")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(activeReq)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String lostId = objectMapper.readTree(createdJson).get("id").asText();

        CreateLostReportRequest cancelledReq = new CreateLostReportRequest(
                "Brass Hostel Key",
                "Room key with blue tag",
                "Engraved 204",
                keysCategory.getId(),
                canteenLocation.getId(),
                "Near counter",
                Instant.now().minus(24, ChronoUnit.HOURS),
                office.getId()
        );
        String cancelledJson = mockMvc.perform(post("/api/v1/lost-reports")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cancelledReq)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String cancelledId = objectMapper.readTree(cancelledJson).get("id").asText();
        mockMvc.perform(post("/api/v1/lost-reports/" + cancelledId + "/cancel")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk());

        // Unauthenticated users cannot browse lost items
        mockMvc.perform(get("/api/v1/lost-reports/public"))
                .andExpect(status().isUnauthorized());

        // Other authenticated student sees anonymized active report, excluding cancelled reports and private fields
        String listJson = mockMvc.perform(get("/api/v1/lost-reports/public")
                        .param("query", "Sony")
                        .param("categoryId", electronicsCategory.getId().toString())
                        .header("Authorization", "Bearer " + otherStudentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].id").value(lostId))
                .andExpect(jsonPath("$.content[0].title").value("Silver Sony Headphones"))
                .andExpect(jsonPath("$.content[0].locationName").value("Main Library"))
                .andExpect(jsonPath("$.content[0].studentContact").doesNotExist())
                .andExpect(jsonPath("$.content[0].distinctiveFeatures").doesNotExist())
                .andExpect(jsonPath("$.content[0].specificLocation").doesNotExist())
                .andReturn().getResponse().getContentAsString();

        assertThat(listJson).doesNotContain("owner@uom.lk");
        assertThat(listJson).doesNotContain("Owner Student");
        assertThat(listJson).doesNotContain("+94771112222");
        assertThat(listJson).doesNotContain("Tiny scratch inside left earcup");
        assertThat(listJson).doesNotContain("Silent Reading Room Desk 9");

        // Another student still gets 404 on the owner-only private endpoint
        mockMvc.perform(get("/api/v1/lost-reports/" + lostId)
                        .header("Authorization", "Bearer " + otherStudentToken))
                .andExpect(status().isNotFound());

        // Public detail returns 404 for cancelled reports
        mockMvc.perform(get("/api/v1/lost-reports/public/" + cancelledId)
                        .header("Authorization", "Bearer " + otherStudentToken))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Rule-based matching connects Lost Reports and Available Found Items, notifies once, isolates access, and supports match claim to collection")
    void testRuleBasedMatching_NotificationDeduplication_Isolation_AndClaimFlow() throws Exception {
        // 1. Finder submits found item (PENDING_HANDOVER) -> should not create match yet
        CreateFoundItemRequest foundReq = new CreateFoundItemRequest(
                "Black Sony Wireless Headphones",
                "Found matte black Sony headphones in black travel case",
                electronicsCategory.getId(),
                libraryLocation.getId(),
                "Second floor corner table",
                Instant.now().minus(3, ChronoUnit.HOURS),
                office.getId()
        );
        String foundJson = mockMvc.perform(post("/api/v1/found-items")
                        .header("Authorization", "Bearer " + finderToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(foundReq)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String foundItemId = objectMapper.readTree(foundJson).get("id").asText();

        // Owner reports lost item
        CreateLostReportRequest lostReq = new CreateLostReportRequest(
                "Sony Wireless Headphones Black",
                "Lost my Sony wireless headphones with black case at library",
                "Serial ends in 8842",
                electronicsCategory.getId(),
                libraryLocation.getId(),
                "Study desk floor 2",
                Instant.now().minus(6, ChronoUnit.HOURS),
                office.getId()
        );
        mockMvc.perform(post("/api/v1/lost-reports")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(lostReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.matchCount").value(0));

        // 2. Officer confirms physical handover -> item becomes AVAILABLE and triggers matching + in-app notification
        mockMvc.perform(post("/api/v1/officer/found-items/" + foundItemId + "/confirm-handover")
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ConfirmHandoverRequest("Officer verified condition"))))
                .andExpect(status().isOk());

        // Fetch matches twice to ensure deduplication (no duplicate matches, no duplicate notifications)
        String matchesJson = mockMvc.perform(get("/api/v1/matches")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].relevance").value("HIGH"))
                .andExpect(jsonPath("$.content[0].status").value("POTENTIAL_MATCH"))
                .andExpect(jsonPath("$.content[0].canClaim").value(true))
                .andExpect(jsonPath("$.content[0].matchedItem.title").value("Black Sony Wireless Headphones"))
                .andExpect(jsonPath("$.content[0].matchedItem.locationName").value("Main Library"))
                .andReturn().getResponse().getContentAsString();

        mockMvc.perform(get("/api/v1/matches")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));

        JsonNode matchNode = objectMapper.readTree(matchesJson).get("content").get(0);
        String matchId = matchNode.get("id").asText();

        // Verify sensitive finder / officer / specificLocation details are absent from match response
        assertThat(matchesJson).doesNotContain("finder@uom.lk");
        assertThat(matchesJson).doesNotContain("Finder One");
        assertThat(matchesJson).doesNotContain("Officer verified condition");
        assertThat(matchesJson).doesNotContain("Second floor corner table");

        // Verify only ONE POTENTIAL_MATCH_FOUND in-app notification was created for the owner
        List<NotificationEntity> ownerNotifications = notificationRepository.findByRecipientIdOrderByCreatedAtDesc(owner.getId());
        long matchNotifCount = ownerNotifications.stream()
                .filter(n -> n.getNotificationType() == NotificationType.POTENTIAL_MATCH_FOUND
                        && n.getRelatedEntityType() == NotificationEntityType.MATCH)
                .count();
        assertThat(matchNotifCount).isEqualTo(1);
        assertThat(itemMatchRepository.count()).isEqualTo(1);

        // Other student gets 0 matches and 404 when accessing owner's match directly or submitting claim
        mockMvc.perform(get("/api/v1/matches")
                        .header("Authorization", "Bearer " + otherStudentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));

        mockMvc.perform(get("/api/v1/matches/" + matchId)
                        .header("Authorization", "Bearer " + otherStudentToken))
                .andExpect(status().isNotFound());

        MockMultipartFile idFile = new MockMultipartFile("studentIdCard", "id.png", "image/png", "id-bytes".getBytes());
        MockMultipartFile proofFile = new MockMultipartFile("ownershipProof", "proof.png", "image/png", "proof-bytes".getBytes());

        mockMvc.perform(multipart("/api/v1/matches/" + matchId + "/claims")
                        .file(idFile)
                        .file(proofFile)
                        .param("indexNumber", "210555X")
                        .param("ownershipDescription", "Attempted hijack claim")
                        .header("Authorization", "Bearer " + otherStudentToken))
                .andExpect(status().isNotFound());

        // 3. Owner submits claim against match -> status transitions to CLAIM_SUBMITTED
        String claimJson = mockMvc.perform(multipart("/api/v1/matches/" + matchId + "/claims")
                        .file(idFile)
                        .file(proofFile)
                        .param("indexNumber", "210123A")
                        .param("ownershipDescription", "Black Sony WH headphones with serial 8842")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andReturn().getResponse().getContentAsString();
        String claimId = objectMapper.readTree(claimJson).get("id").asText();

        mockMvc.perform(get("/api/v1/matches/" + matchId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CLAIM_SUBMITTED"))
                .andExpect(jsonPath("$.canClaim").value(false));

        // 4. Officer approves claim -> status is CLAIM_APPROVED (not collected yet)
        mockMvc.perform(post("/api/v1/officer/claims/" + claimId + "/approve")
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ApproveClaimRequest("Verified Sony serial"))))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/matches/" + matchId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CLAIM_APPROVED"));

        // 5. Officer confirms physical collection -> status becomes ITEM_COLLECTED
        UUID lostReportId = UUID.fromString(matchNode.get("lostReportId").asText());
        mockMvc.perform(post("/api/v1/officer/claims/" + claimId + "/confirm-collection")
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ConfirmCollectionRequest("Handed over physically", lostReportId))))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/matches/" + matchId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ITEM_COLLECTED"));
    }
}
