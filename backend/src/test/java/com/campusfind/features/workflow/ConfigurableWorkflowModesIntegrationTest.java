package com.campusfind.features.workflow;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.campusfind.domain.auth.UserRole;
import com.campusfind.domain.claim.ClaimStatus;
import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.domain.lostreport.LostReportStatus;
import com.campusfind.domain.notification.NotificationType;
import com.campusfind.domain.reputation.ReputationTransactionStatus;
import com.campusfind.domain.reputation.ReputationTransactionType;
import com.campusfind.domain.workflow.WorkflowMode;
import com.campusfind.features.admin.WorkflowConfigService;
import com.campusfind.features.admin.dto.AdminOverrideCompleteRequest;
import com.campusfind.features.admin.dto.SwitchWorkflowModeRequest;
import com.campusfind.features.collection.dto.ConfirmMode2CollectionRequest;
import com.campusfind.features.item.dto.ConfirmHandoverRequest;
import com.campusfind.features.item.dto.CreateFoundItemRequest;
import com.campusfind.features.lostreport.dto.CreateLostReportRequest;
import com.campusfind.features.matching.dto.CreateManualMatchRequest;
import com.campusfind.features.notification.scheduler.ReminderSchedulerService;
import com.campusfind.infrastructure.persistence.entity.CategoryEntity;
import com.campusfind.infrastructure.persistence.entity.CategoryReputationRuleEntity;
import com.campusfind.infrastructure.persistence.entity.ClaimEntity;
import com.campusfind.infrastructure.persistence.entity.FoundItemEntity;
import com.campusfind.infrastructure.persistence.entity.LocationEntity;
import com.campusfind.infrastructure.persistence.entity.SecurityOfficeEntity;
import com.campusfind.infrastructure.persistence.entity.SecurityOfficerProfileEntity;
import com.campusfind.infrastructure.persistence.entity.UserEntity;
import com.campusfind.infrastructure.persistence.repository.AuditLogRepository;
import com.campusfind.infrastructure.persistence.repository.CategoryRepository;
import com.campusfind.infrastructure.persistence.repository.CategoryReputationRuleRepository;
import com.campusfind.infrastructure.persistence.repository.ClaimEvidenceRepository;
import com.campusfind.infrastructure.persistence.repository.ClaimRepository;
import com.campusfind.infrastructure.persistence.repository.FoundItemHandoverLogRepository;
import com.campusfind.infrastructure.persistence.repository.FoundItemRepository;
import com.campusfind.infrastructure.persistence.repository.HandoverReminderLogRepository;
import com.campusfind.infrastructure.persistence.repository.ItemCollectionLogRepository;
import com.campusfind.infrastructure.persistence.repository.ItemMatchRepository;
import com.campusfind.infrastructure.persistence.repository.LocationRepository;
import com.campusfind.infrastructure.persistence.repository.LostReportAuditLogRepository;
import com.campusfind.infrastructure.persistence.repository.LostReportRepository;
import com.campusfind.infrastructure.persistence.repository.NotificationRepository;
import com.campusfind.infrastructure.persistence.repository.ReputationTransactionRepository;
import com.campusfind.infrastructure.persistence.repository.SecurityOfficeRepository;
import com.campusfind.infrastructure.persistence.repository.SecurityOfficerProfileRepository;
import com.campusfind.infrastructure.persistence.repository.UserRepository;
import com.campusfind.infrastructure.persistence.repository.WorkflowModeHistoryRepository;
import com.campusfind.infrastructure.security.JwtTokenService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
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
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
class ConfigurableWorkflowModesIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private SecurityOfficeRepository officeRepository;
    @Autowired private SecurityOfficerProfileRepository officerProfileRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private CategoryReputationRuleRepository reputationRuleRepository;
    @Autowired private LocationRepository locationRepository;
    @Autowired private FoundItemRepository foundItemRepository;
    @Autowired private LostReportAuditLogRepository lostReportAuditLogRepository;
    @Autowired private LostReportRepository lostReportRepository;
    @Autowired private ItemMatchRepository itemMatchRepository;
    @Autowired private ClaimRepository claimRepository;
    @Autowired private ClaimEvidenceRepository claimEvidenceRepository;
    @Autowired private ItemCollectionLogRepository collectionLogRepository;
    @Autowired private FoundItemHandoverLogRepository handoverLogRepository;
    @Autowired private HandoverReminderLogRepository reminderLogRepository;
    @Autowired private NotificationRepository notificationRepository;
    @Autowired private ReputationTransactionRepository reputationRepository;
    @Autowired private AuditLogRepository auditLogRepository;
    @Autowired private WorkflowModeHistoryRepository workflowModeHistoryRepository;
    @Autowired private WorkflowConfigService workflowConfigService;
    @Autowired private ReminderSchedulerService reminderSchedulerService;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtTokenService jwtTokenService;

    private UserEntity admin;
    private UserEntity officer;
    private UserEntity finder;
    private UserEntity ownerA;
    private UserEntity claimantB;

    private String adminToken;
    private String officerToken;
    private String finderToken;
    private String ownerAToken;
    private String claimantBToken;

    private CategoryEntity electronics;
    private LocationEntity library;
    private SecurityOfficeEntity office;

    @BeforeEach
    void setUp() {
        cleanUp();

        office = officeRepository.save(new SecurityOfficeEntity(
                "Central Security Office", "Admin Ground Floor", "security@uom.lk", "0112650301", "24/7"));

        electronics = categoryRepository.save(new CategoryEntity("Electronics", "Devices", true));
        reputationRuleRepository.save(new CategoryReputationRuleEntity(
                electronics, ReputationTransactionType.FOUND_ITEM_HANDOVER, 25, true));
        library = locationRepository.save(new LocationEntity("Library", "Main Zone", "Central Library", true));

        admin = userRepository.save(new UserEntity(
                "admin.wf@uom.lk", passwordEncoder.encode("Password123!"), "Super Admin", UserRole.SUPER_ADMIN));
        officer = userRepository.save(new UserEntity(
                "officer.wf@uom.lk", passwordEncoder.encode("Password123!"), "Security Officer", UserRole.SECURITY_OFFICER));
        officerProfileRepository.save(new SecurityOfficerProfileEntity(officer.getId(), office, "SEC-101"));

        finder = new UserEntity("finder.wf@uom.lk", passwordEncoder.encode("Password123!"), "Student Finder", UserRole.STUDENT);
        finder.setIndexNumber("230001A");
        finder.setPhoneNumber("0771111111");
        finder = userRepository.save(finder);

        ownerA = new UserEntity("ownera.wf@uom.lk", passwordEncoder.encode("Password123!"), "Owner Alice", UserRole.STUDENT);
        ownerA.setIndexNumber("230002B");
        ownerA.setPhoneNumber("0772222222");
        ownerA = userRepository.save(ownerA);

        claimantB = new UserEntity("claimantb.wf@uom.lk", passwordEncoder.encode("Password123!"), "Claimant Bob", UserRole.STUDENT);
        claimantB.setIndexNumber("230003C");
        claimantB.setPhoneNumber("0773333333");
        claimantB = userRepository.save(claimantB);

        adminToken = jwtTokenService.generateToken(admin);
        officerToken = jwtTokenService.generateToken(officer);
        finderToken = jwtTokenService.generateToken(finder);
        ownerAToken = jwtTokenService.generateToken(ownerA);
        claimantBToken = jwtTokenService.generateToken(claimantB);

        // Reset mode to SECURITY_MANAGED for deterministic test isolation
        workflowConfigService.switchWorkflowMode(admin.getEmail(),
                new SwitchWorkflowModeRequest(WorkflowMode.SECURITY_MANAGED, "Test reset to Mode 1"));
    }

    @AfterEach
    void cleanUp() {
        reminderLogRepository.deleteAll();
        collectionLogRepository.deleteAll();
        handoverLogRepository.deleteAll();
        claimEvidenceRepository.deleteAll();
        claimRepository.deleteAll();
        itemMatchRepository.deleteAll();
        foundItemRepository.deleteAll();
        lostReportAuditLogRepository.deleteAll();
        lostReportRepository.deleteAll();
        reputationRepository.deleteAll();
        notificationRepository.deleteAll();
        auditLogRepository.deleteAll();
        workflowModeHistoryRepository.deleteAll();
        officerProfileRepository.deleteAll();
        reputationRuleRepository.deleteAll();
        categoryRepository.deleteAll();
        locationRepository.deleteAll();
        officeRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("Authorization & Snapshot: Only SUPER_ADMIN can switch mode and existing reports keep original mode snapshot")
    void adminOnlySwitchModeAndSnapshotPreservation() throws Exception {
        // Student and Officer forbidden from switching mode
        SwitchWorkflowModeRequest switchTo2 = new SwitchWorkflowModeRequest(
                WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION, "Enable student self-service");

        mockMvc.perform(put("/api/v1/admin/system-config/workflow-mode")
                        .header("Authorization", "Bearer " + finderToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(switchTo2)))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/v1/admin/system-config/workflow-mode")
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(switchTo2)))
                .andExpect(status().isForbidden());

        // Create a Mode 1 found report & Mode 1 lost report while Mode 1 is active
        CreateFoundItemRequest m1FoundReq = new CreateFoundItemRequest(
                "Sony Headphones Mode1", "Black headphones found in study hall",
                electronics.getId(), library.getId(), "2nd Floor Desk",
                Instant.now().minus(1, ChronoUnit.HOURS), office.getId());

        MvcResult m1Res = mockMvc.perform(post("/api/v1/found-items")
                        .header("Authorization", "Bearer " + finderToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(m1FoundReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.workflowMode", is("SECURITY_MANAGED")))
                .andExpect(jsonPath("$.handoverStatus", is("PENDING")))
                .andReturn();
        UUID m1ItemId = UUID.fromString(objectMapper.readTree(m1Res.getResponse().getContentAsString()).get("id").asText());

        // Super Admin switches to Mode 2
        mockMvc.perform(put("/api/v1/admin/system-config/workflow-mode")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(switchTo2)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeMode", is("STUDENT_REPORTED_SECURITY_COLLECTION")));

        // Verify workflow mode history was recorded
        mockMvc.perform(get("/api/v1/admin/system-config/workflow-mode/history")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].newMode", is("STUDENT_REPORTED_SECURITY_COLLECTION")))
                .andExpect(jsonPath("$.content[0].previousMode", is("SECURITY_MANAGED")));

        // Existing Mode 1 item remains Mode 1 and still requires officer confirmation (student self-confirm rejected)
        mockMvc.perform(post("/api/v1/found-items/" + m1ItemId + "/confirm-handover")
                        .header("Authorization", "Bearer " + finderToken))
                .andExpect(status().isConflict());

        // Officer confirmation on Mode 1 item STILL works after global switch to Mode 2
        mockMvc.perform(post("/api/v1/officer/found-items/" + m1ItemId + "/confirm-handover")
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ConfirmHandoverRequest("Received safely"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.handoverStatus", is("CONFIRMED")))
                .andExpect(jsonPath("$.availabilityStatus", is("AVAILABLE")))
                .andExpect(jsonPath("$.handoverVerifiedByOfficer", is(true)));

        // New Lost Report created after switch receives Mode 2 snapshot
        CreateLostReportRequest m2LostReq = new CreateLostReportRequest(
                "Blue Kindle Mode2", "Left a blue Kindle near library entrance", "Cracked corner bezel",
                electronics.getId(), library.getId(), "Entrance",
                Instant.now().minus(2, ChronoUnit.HOURS), office.getId(),
                "Navy Blue", "Amazon Paperwhite", "SN-SECRET-999");

        mockMvc.perform(post("/api/v1/lost-reports")
                        .header("Authorization", "Bearer " + ownerAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(m2LostReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.workflowMode", is("STUDENT_REPORTED_SECURITY_COLLECTION")))
                .andExpect(jsonPath("$.serialNumber", is("SN-SECRET-999")));

        // Public Lost Items response exposes colour & brandModel safely, NEVER serialNumber or PII
        mockMvc.perform(get("/api/v1/lost-reports/public")
                        .header("Authorization", "Bearer " + finderToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].colour", is("Navy Blue")))
                .andExpect(jsonPath("$.content[0].brandModel", is("Amazon Paperwhite")))
                .andExpect(jsonPath("$.content[0].serialNumber").doesNotExist())
                .andExpect(jsonPath("$.content[0].studentContact").doesNotExist());

        // Cross-mode manual match between Mode 2 lost report and Mode 1 found item must be rejected
        UUID m2LostId = lostReportRepository.findByStudentIdOrderByCreatedAtDesc(
                ownerA.getId(), org.springframework.data.domain.PageRequest.of(0, 10)).getContent().get(0).getId();

        // Create a Mode 1 found item by switching temporarily? Wait: m1ItemId is Mode 1 and belongs to finder!
        mockMvc.perform(post("/api/v1/matches/manual")
                        .header("Authorization", "Bearer " + finderToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateManualMatchRequest(m2LostId, m1ItemId))))
                .andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Mode 2 End-to-End: WITH_FINDER -> Self-Handover (RESERVED pts) -> Multiple Claims -> Owner Collection (NOT_FULFILLED + CREDITED pts + hidden)")
    void mode2EndToEndWorkflowPointsAndMultipleClaims() throws Exception {
        // Admin enables Mode 2
        mockMvc.perform(put("/api/v1/admin/system-config/workflow-mode")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new SwitchWorkflowModeRequest(WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION, "University Mode 2"))))
                .andExpect(status().isOk());

        // Owner A creates Lost Report in Mode 2
        MvcResult lostRes = mockMvc.perform(post("/api/v1/lost-reports")
                        .header("Authorization", "Bearer " + ownerAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateLostReportRequest(
                                "Casio Scientific Calculator", "Lost calculator after math lecture", "Initials A.M. on back",
                                electronics.getId(), library.getId(), "Reading Room",
                                Instant.now().minus(3, ChronoUnit.HOURS), office.getId(),
                                "Silver", "fx-991EX", "CASIO-4455"))))
                .andExpect(status().isCreated())
                .andReturn();
        UUID ownerLostId = UUID.fromString(objectMapper.readTree(lostRes.getResponse().getContentAsString()).get("id").asText());

        // Finder creates Found Report selecting NO ("Still with me")
        CreateFoundItemRequest withFinderReq = new CreateFoundItemRequest(
                "Scientific Calculator", "Found near main library table",
                electronics.getId(), library.getId(), "Desk 4B",
                Instant.now().minus(1, ChronoUnit.HOURS), office.getId(),
                null, "Silver", "Casio fx-991EX", false);

        MvcResult withFinderRes = mockMvc.perform(post("/api/v1/found-items")
                        .header("Authorization", "Bearer " + finderToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(withFinderReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.workflowMode", is("STUDENT_REPORTED_SECURITY_COLLECTION")))
                .andExpect(jsonPath("$.handoverStatus", is("WITH_FINDER")))
                .andExpect(jsonPath("$.availabilityStatus", is("AVAILABLE")))
                .andExpect(jsonPath("$.handoverVerifiedByOfficer", is(false)))
                .andReturn();
        UUID foundItemId = UUID.fromString(objectMapper.readTree(withFinderRes.getResponse().getContentAsString()).get("id").asText());

        // CRITICAL MODE 2 RULE: WITH_FINDER item IS immediately publicly visible in Browse Found Items
        mockMvc.perform(get("/api/v1/found-items/public")
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()", is(1)))
                .andExpect(jsonPath("$.content[0].handoverStatus", is("WITH_FINDER")))
                .andExpect(jsonPath("$.content[0].availabilityStatus", is("AVAILABLE")))
                .andExpect(jsonPath("$.content[0].finderName").doesNotExist());
        mockMvc.perform(get("/api/v1/found-items/public/" + foundItemId)
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.handoverStatus", is("WITH_FINDER")));

        // Verify points are NOT reserved or credited while WITH_FINDER
        mockMvc.perform(get("/api/v1/users/me/reputation")
                        .header("Authorization", "Bearer " + finderToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentBalance", is(0)))
                .andExpect(jsonPath("$.reservedBalance", is(0)));

        // Student (Claimant Bob) CAN directly claim a publicly listed WITH_FINDER item (Case A: pre-handover claim)
        MvcResult bobClaimRes = mockMvc.perform(multipart("/api/v1/found-items/" + foundItemId + "/claims")
                        .param("indexNumber", "230003C")
                        .param("ownershipDescription", "I lost a silver Casio scientific calculator yesterday")
                        .header("Authorization", "Bearer " + claimantBToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status", is("PENDING")))
                .andExpect(jsonPath("$.foundItemHandoverStatus", is("WITH_FINDER")))
                .andReturn();
        UUID bobClaimId = UUID.fromString(objectMapper.readTree(bobClaimRes.getResponse().getContentAsString()).get("id").asText());

        // Finder received HANDOVER_REQUESTED notification upon WITH_FINDER claim
        assertThat(notificationRepository.findAll().stream()
                .filter(n -> n.getRecipient().getId().equals(finder.getId()))
                .filter(n -> n.getNotificationType() == NotificationType.HANDOVER_REQUESTED)
                .count()).isGreaterThanOrEqualTo(1);

        // Found Item remains visible with CLAIMED status & activeClaimsCount = 1 while still WITH_FINDER
        mockMvc.perform(get("/api/v1/found-items/public/" + foundItemId)
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.handoverStatus", is("WITH_FINDER")))
                .andExpect(jsonPath("$.availabilityStatus", is("CLAIMED")))
                .andExpect(jsonPath("$.activeClaimsCount", is(1)));

        // Security Officer CANNOT approve/verify Mode 2 handover, but retains read-only claim oversight
        mockMvc.perform(post("/api/v1/officer/found-items/" + foundItemId + "/confirm-handover")
                        .header("Authorization", "Bearer " + officerToken))
                .andExpect(status().isConflict());
        mockMvc.perform(get("/api/v1/claims/" + bobClaimId)
                        .header("Authorization", "Bearer " + officerToken))
                .andExpect(status().isOk());

        // Finder uses Method B ("I Found Something Similar") to notify Owner A while WITH_FINDER
        MvcResult matchRes = mockMvc.perform(post("/api/v1/matches/manual")
                        .header("Authorization", "Bearer " + finderToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateManualMatchRequest(ownerLostId, foundItemId))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.matchStatus", is("READY_FOR_OWNER_REVIEW")))
                .andReturn();
        UUID matchId = UUID.fromString(objectMapper.readTree(matchRes.getResponse().getContentAsString()).get("matchId").asText());

        // Owner A received notification mentioning NOT yet handed over to Security Office
        assertThat(notificationRepository.findAll().stream()
                .filter(n -> n.getRecipient().getId().equals(ownerA.getId()))
                .filter(n -> n.getNotificationType() == NotificationType.POTENTIAL_MATCH_FOUND)
                .anyMatch(n -> n.getMessage().contains("not yet been handed over"))).isTrue();

        // Owner A submits competing Claim against matched WITH_FINDER item
        MvcResult ownerClaimRes = mockMvc.perform(multipart("/api/v1/matches/" + matchId + "/claims")
                        .param("ownershipDescription", "My Casio fx-991EX has initials A.M. scratched on battery cover")
                        .param("intendedCollection", "true")
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.workflowMode", is("STUDENT_REPORTED_SECURITY_COLLECTION")))
                .andExpect(jsonPath("$.status", is("PENDING")))
                .andExpect(jsonPath("$.foundItemHandoverStatus", is("WITH_FINDER")))
                .andExpect(jsonPath("$.lostReportId", is(ownerLostId.toString())))
                .andReturn();
        UUID ownerClaimId = UUID.fromString(objectMapper.readTree(ownerClaimRes.getResponse().getContentAsString()).get("id").asText());

        // Owner A CANNOT confirm collection BEFORE finder hands item over
        mockMvc.perform(post("/api/v1/claims/" + ownerClaimId + "/confirm-collection")
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isConflict());

        // Unrelated student CANNOT access or confirm Owner A's claim
        mockMvc.perform(post("/api/v1/claims/" + ownerClaimId + "/confirm-collection")
                        .header("Authorization", "Bearer " + claimantBToken))
                .andExpect(status().isNotFound());

        // Non-finder CANNOT confirm finder's handover
        mockMvc.perform(post("/api/v1/found-items/" + foundItemId + "/confirm-handover")
                        .header("Authorization", "Bearer " + ownerAToken))
                .andExpect(status().isForbidden());

        // Finder confirms physical handover to University Security Office
        mockMvc.perform(post("/api/v1/found-items/" + foundItemId + "/confirm-handover")
                        .header("Authorization", "Bearer " + finderToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.handoverStatus", is("SELF_CONFIRMED")))
                .andExpect(jsonPath("$.availabilityStatus", is("CLAIMED")))
                .andExpect(jsonPath("$.activeClaimsCount", is(2)))
                .andExpect(jsonPath("$.reservedPoints", is(25)))
                .andExpect(jsonPath("$.handoverVerifiedByOfficer", is(false)))
                .andExpect(jsonPath("$.selfConfirmedHandoverAt", not(nullValue())));

        // Stage 1 Points Verification: RESERVED = 25, CREDITED = 0!
        mockMvc.perform(get("/api/v1/users/me/reputation")
                        .header("Authorization", "Bearer " + finderToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reservedBalance", is(25)))
                .andExpect(jsonPath("$.currentBalance", is(0)));

        // Item remains visible in public Browse Found Items (as CLAIMED) without PII!
        mockMvc.perform(get("/api/v1/found-items/public")
                        .header("Authorization", "Bearer " + claimantBToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()", is(1)))
                .andExpect(jsonPath("$.content[0].availabilityStatus", is("CLAIMED")))
                .andExpect(jsonPath("$.content[0].handoverStatus", is("SELF_CONFIRMED")))
                .andExpect(jsonPath("$.content[0].activeClaimsCount", is(2)))
                .andExpect(jsonPath("$.content[0].handoverVerifiedByOfficer", is(false)))
                .andExpect(jsonPath("$.content[0].finderName").doesNotExist());

        // Multiple-claim count visible to Admin oversight
        mockMvc.perform(get("/api/v1/admin/oversight/summary")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.multipleClaimCases", is(1)));

        // Security Officer website approval must be blocked on Mode 2 claims; Admin retains read oversight
        mockMvc.perform(post("/api/v1/officer/claims/" + ownerClaimId + "/approve")
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/claims/" + ownerClaimId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        // Owner A physically verifies and collects at Security Office, then confirms in CampusFind
        mockMvc.perform(post("/api/v1/claims/" + ownerClaimId + "/confirm-collection")
                        .header("Authorization", "Bearer " + ownerAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ConfirmMode2CollectionRequest(null))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.claimStatus", is("COMPLETED")))
                .andExpect(jsonPath("$.itemAvailabilityStatus", is("COMPLETED")))
                .andExpect(jsonPath("$.lostReportStatus", is("RECOVERED")))
                .andExpect(jsonPath("$.pointsAwarded", is(25)));

        // Competing claim (Bob) must be automatically closed as NOT_FULFILLED
        ClaimEntity bobClaimReloaded = claimRepository.findById(bobClaimId).orElseThrow();
        assertThat(bobClaimReloaded.getStatus()).isEqualTo(ClaimStatus.NOT_FULFILLED);

        // Bob cannot confirm collection after item is COMPLETED
        mockMvc.perform(post("/api/v1/claims/" + bobClaimId + "/confirm-collection")
                        .header("Authorization", "Bearer " + claimantBToken))
                .andExpect(status().isConflict());

        // Owner A's Lost Report is RECOVERED and retains full DB history
        assertThat(lostReportRepository.findById(ownerLostId).orElseThrow().getStatus())
                .isEqualTo(LostReportStatus.RECOVERED);

        // Stage 2 Points Verification: RESERVED = 0, CREDITED = 25!
        mockMvc.perform(get("/api/v1/users/me/reputation")
                        .header("Authorization", "Bearer " + finderToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reservedBalance", is(0)))
                .andExpect(jsonPath("$.currentBalance", is(25)))
                .andExpect(jsonPath("$.totalEarned", is(25)));

        assertThat(reputationRepository.findByStatus(ReputationTransactionStatus.CREDITED)).hasSize(1);

        // Completed item disappears from public Browse Found Items
        mockMvc.perform(get("/api/v1/found-items/public")
                        .header("Authorization", "Bearer " + claimantBToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()", is(0)));
        mockMvc.perform(get("/api/v1/found-items/public/" + foundItemId)
                        .header("Authorization", "Bearer " + claimantBToken))
                .andExpect(status().isNotFound());

        // Record is preserved in Finder's My Found Reports with credited points = 25
        mockMvc.perform(get("/api/v1/found-items/me")
                        .header("Authorization", "Bearer " + finderToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].availabilityStatus", is("COMPLETED")))
                .andExpect(jsonPath("$.content[0].creditedPoints", is(25)))
                .andExpect(jsonPath("$.content[0].reservedPoints", is(0)));
    }

    @Test
    @DisplayName("Mode 2 Scheduler, 7-Day Overdue Policy, and Audited Admin Override")
    void mode2DailyRemindersSevenDayOverdueAndAdminOverride() throws Exception {
        workflowConfigService.switchWorkflowMode(admin.getEmail(),
                new SwitchWorkflowModeRequest(WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION, "Mode 2 scheduler test"));

        // 1. Item still WITH_FINDER aged 2 days -> daily reminder once per day (idempotent)
        FoundItemEntity day2Item = new FoundItemEntity(
                "Black Umbrella", "Found near auditorium", electronics, library, "Hallway",
                Instant.now().minus(50, ChronoUnit.HOURS), finder, office);
        day2Item.setWorkflowMode(WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION);
        day2Item.setHandoverStatus(HandoverStatus.WITH_FINDER);
        day2Item.setAvailabilityStatus(ItemAvailabilityStatus.UNAVAILABLE);
        day2Item.setCreatedAt(Instant.now().minus(50, ChronoUnit.HOURS));
        day2Item = foundItemRepository.save(day2Item);

        // 2. Item still WITH_FINDER aged 8 days -> transitions to OVERDUE (no points awarded)
        FoundItemEntity overdueItem = new FoundItemEntity(
                "Charger Adapter", "White laptop charger", electronics, library, "Lab 2",
                Instant.now().minus(8, ChronoUnit.DAYS), finder, office);
        overdueItem.setWorkflowMode(WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION);
        overdueItem.setHandoverStatus(HandoverStatus.WITH_FINDER);
        overdueItem.setAvailabilityStatus(ItemAvailabilityStatus.UNAVAILABLE);
        overdueItem.setCreatedAt(Instant.now().minus(8, ChronoUnit.DAYS));
        overdueItem = foundItemRepository.save(overdueItem);

        // First scheduler run sends Day 2 reminder & marks 8-day item OVERDUE
        int firstRunCount = reminderSchedulerService.processMode2WithFinderRemindersAndOverdue();
        assertThat(firstRunCount).isEqualTo(2);

        // Second run same day does NOT duplicate reminder or re-trigger overdue
        int secondRunCount = reminderSchedulerService.processMode2WithFinderRemindersAndOverdue();
        assertThat(secondRunCount).isEqualTo(0);

        FoundItemEntity reloadedOverdue = foundItemRepository.findById(overdueItem.getId()).orElseThrow();
        assertThat(reloadedOverdue.getHandoverStatus()).isEqualTo(HandoverStatus.OVERDUE);
        assertThat(reloadedOverdue.getOverdueAt()).isNotNull();
        assertThat(reputationRepository.sumReservedPointsByUserId(finder.getId())).isEqualTo(0);
        assertThat(reputationRepository.sumPointsByUserId(finder.getId())).isEqualTo(0);

        // 3. Mode 2 immediate YES handover + Admin Override Complete credits reserved points ONCE and audits it
        MvcResult yesRes = mockMvc.perform(post("/api/v1/found-items")
                        .header("Authorization", "Bearer " + finderToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateFoundItemRequest(
                                "Leather Wallet", "Brown wallet handed directly to Security Desk",
                                electronics.getId(), library.getId(), "Entrance",
                                Instant.now().minus(1, ChronoUnit.HOURS), office.getId(),
                                null, "Brown", null, true))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.handoverStatus", is("SELF_CONFIRMED")))
                .andExpect(jsonPath("$.availabilityStatus", is("AVAILABLE")))
                .andReturn();
        UUID yesItemId = UUID.fromString(objectMapper.readTree(yesRes.getResponse().getContentAsString()).get("id").asText());

        // Check Admin oversight summary shows reserved points
        mockMvc.perform(get("/api/v1/admin/oversight/summary")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeWorkflowMode", is("STUDENT_REPORTED_SECURITY_COLLECTION")))
                .andExpect(jsonPath("$.itemsWithFinder", is(1)))
                .andExpect(jsonPath("$.itemsHandedOverMode2", is(1)))
                .andExpect(jsonPath("$.overdueHandovers", is(1)))
                .andExpect(jsonPath("$.reservedPointsTotal", is(25)));

        // Non-admin blocked from override
        mockMvc.perform(post("/api/v1/admin/oversight/found-items/" + yesItemId + "/override-complete")
                        .header("Authorization", "Bearer " + finderToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AdminOverrideCompleteRequest(null, true, "Attempt"))))
                .andExpect(status().isForbidden());

        // Super Admin overrides completion with reason
        mockMvc.perform(post("/api/v1/admin/oversight/found-items/" + yesItemId + "/override-complete")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AdminOverrideCompleteRequest(
                                null, true, "Owner verified at Security Desk without phone access"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availabilityStatus", is("COMPLETED")));

        // Verify credited points and audit record
        mockMvc.perform(get("/api/v1/users/me/reputation")
                        .header("Authorization", "Bearer " + finderToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reservedBalance", is(0)))
                .andExpect(jsonPath("$.currentBalance", is(25)));

        assertThat(auditLogRepository.findAll().stream()
                .anyMatch(a -> "ADMIN_OVERRIDE_COMPLETE".equals(a.getAction())
                        && yesItemId.toString().equals(a.getEntityId()))).isTrue();
    }
}
