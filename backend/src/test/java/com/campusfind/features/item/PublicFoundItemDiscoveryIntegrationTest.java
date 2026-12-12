package com.campusfind.features.item;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.campusfind.domain.auth.UserRole;
import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.features.collection.dto.ConfirmCollectionRequest;
import com.campusfind.features.item.dto.ConfirmHandoverRequest;
import com.campusfind.infrastructure.persistence.entity.CategoryEntity;
import com.campusfind.infrastructure.persistence.entity.FoundItemEntity;
import com.campusfind.infrastructure.persistence.entity.LocationEntity;
import com.campusfind.infrastructure.persistence.entity.SecurityOfficeEntity;
import com.campusfind.infrastructure.persistence.entity.SecurityOfficerProfileEntity;
import com.campusfind.infrastructure.persistence.entity.UserEntity;
import com.campusfind.infrastructure.persistence.repository.AuditLogRepository;
import com.campusfind.infrastructure.persistence.repository.CategoryRepository;
import com.campusfind.infrastructure.persistence.repository.ClaimEvidenceRepository;
import com.campusfind.infrastructure.persistence.repository.ClaimRepository;
import com.campusfind.infrastructure.persistence.repository.FoundItemHandoverLogRepository;
import com.campusfind.infrastructure.persistence.repository.FoundItemRepository;
import com.campusfind.infrastructure.persistence.repository.ItemCollectionLogRepository;
import com.campusfind.infrastructure.persistence.repository.LocationRepository;
import com.campusfind.infrastructure.persistence.repository.NotificationRepository;
import com.campusfind.infrastructure.persistence.repository.ReputationTransactionRepository;
import com.campusfind.infrastructure.persistence.repository.SecurityOfficeRepository;
import com.campusfind.infrastructure.persistence.repository.SecurityOfficerProfileRepository;
import com.campusfind.infrastructure.persistence.repository.UserRepository;
import com.campusfind.infrastructure.security.JwtTokenService;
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

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
class PublicFoundItemDiscoveryIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private SecurityOfficeRepository officeRepository;
    @Autowired private SecurityOfficerProfileRepository officerProfileRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private LocationRepository locationRepository;
    @Autowired private FoundItemRepository foundItemRepository;
    @Autowired private FoundItemHandoverLogRepository handoverLogRepository;
    @Autowired private ClaimRepository claimRepository;
    @Autowired private ClaimEvidenceRepository claimEvidenceRepository;
    @Autowired private ItemCollectionLogRepository collectionLogRepository;
    @Autowired private NotificationRepository notificationRepository;
    @Autowired private ReputationTransactionRepository reputationRepository;
    @Autowired private AuditLogRepository auditLogRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtTokenService jwtTokenService;

    private UserEntity finder;
    private UserEntity studentOwner;
    private UserEntity officerUser;
    private String finderToken;
    private String studentToken;
    private String officerToken;

    private CategoryEntity electronicsCategory;
    private CategoryEntity accessoriesCategory;
    private LocationEntity libraryLocation;
    private LocationEntity lectureHallLocation;
    private SecurityOfficeEntity office;

    private FoundItemEntity pendingItem;
    private FoundItemEntity availableItem;
    private FoundItemEntity claimPendingItem;
    private FoundItemEntity returnedItem;
    private FoundItemEntity disposedItem;

    @BeforeEach
    void setUp() {
        tearDown();

        finder = new UserEntity("finder.pub@uom.lk", passwordEncoder.encode("Pass1234!"), "Finder Secret Name", UserRole.STUDENT);
        finder.setEmailVerified(true);
        finder.setPhoneNumber("+94771112223");
        userRepository.save(finder);
        finderToken = jwtTokenService.generateToken(finder);

        studentOwner = new UserEntity("owner.pub@uom.lk", passwordEncoder.encode("Pass1234!"), "Rightful Owner", UserRole.STUDENT);
        studentOwner.setEmailVerified(true);
        userRepository.save(studentOwner);
        studentToken = jwtTokenService.generateToken(studentOwner);

        officerUser = new UserEntity("officer.pub@uom.lk", passwordEncoder.encode("Pass1234!"), "Officer Secret", UserRole.SECURITY_OFFICER);
        officerUser.setEmailVerified(true);
        userRepository.save(officerUser);
        officerToken = jwtTokenService.generateToken(officerUser);

        office = new SecurityOfficeEntity("Central Security Desk", "Main Gate Vault Shelf 4", "sec@uom.lk", "0112650000", "24/7");
        officeRepository.save(office);
        officerProfileRepository.save(new SecurityOfficerProfileEntity(officerUser.getId(), office, "SEC-777"));

        electronicsCategory = categoryRepository.save(new CategoryEntity("Electronics", "Devices", true));
        accessoriesCategory = categoryRepository.save(new CategoryEntity("Wallets & Keys", "Personal items", true));

        libraryLocation = locationRepository.save(new LocationEntity("University Library", "Library zone", "Academic", true));
        lectureHallLocation = locationRepository.save(new LocationEntity("Main Lecture Hall", "Lecture complex", "Academic", true));

        pendingItem = new FoundItemEntity(
                "Pending Gold Ring",
                "Still with finder, not handed over",
                accessoriesCategory,
                libraryLocation,
                "Secret locker 99",
                Instant.now().minus(1, ChronoUnit.HOURS),
                finder,
                office
        );
        foundItemRepository.save(pendingItem);

        availableItem = new FoundItemEntity(
                "Black Wallet",
                "Found near entrance turnstiles",
                accessoriesCategory,
                libraryLocation,
                "Vault Shelf A-12 Private Serial #99881",
                Instant.now().minus(3, ChronoUnit.HOURS),
                finder,
                office
        );
        availableItem.setHandoverStatus(HandoverStatus.CONFIRMED);
        availableItem.setAvailabilityStatus(ItemAvailabilityStatus.AVAILABLE);
        availableItem.setReceivingOfficer(officerUser);
        availableItem.setHandoverConfirmedAt(Instant.now().minus(2, ChronoUnit.HOURS));
        availableItem.setOfficerNotes("CONFIDENTIAL: Inside pocket has student card ending 442");
        foundItemRepository.save(availableItem);

        claimPendingItem = new FoundItemEntity(
                "Scientific Calculator",
                "Casio calculator found on lecture bench",
                electronicsCategory,
                lectureHallLocation,
                "Vault Shelf B-4",
                Instant.now().minus(6, ChronoUnit.HOURS),
                finder,
                office
        );
        claimPendingItem.setHandoverStatus(HandoverStatus.CONFIRMED);
        claimPendingItem.setAvailabilityStatus(ItemAvailabilityStatus.CLAIM_PENDING);
        claimPendingItem.setReceivingOfficer(officerUser);
        foundItemRepository.save(claimPendingItem);

        returnedItem = new FoundItemEntity(
                "Insulated Water Bottle",
                "Silver bottle returned after verification",
                accessoriesCategory,
                lectureHallLocation,
                "Vault Shelf C-1",
                Instant.now().minus(2, ChronoUnit.DAYS),
                finder,
                office
        );
        returnedItem.setHandoverStatus(HandoverStatus.CONFIRMED);
        returnedItem.setAvailabilityStatus(ItemAvailabilityStatus.RETURNED);
        foundItemRepository.save(returnedItem);

        disposedItem = new FoundItemEntity(
                "Legacy Disposed Item",
                "Should never be public",
                electronicsCategory,
                libraryLocation,
                "Archive",
                Instant.now().minus(60, ChronoUnit.DAYS),
                finder,
                office
        );
        disposedItem.setHandoverStatus(HandoverStatus.CONFIRMED);
        disposedItem.setAvailabilityStatus(ItemAvailabilityStatus.DISPOSED);
        foundItemRepository.save(disposedItem);
    }

    @AfterEach
    void tearDown() {
        claimEvidenceRepository.deleteAll();
        collectionLogRepository.deleteAll();
        claimRepository.deleteAll();
        reputationRepository.deleteAll();
        notificationRepository.deleteAll();
        handoverLogRepository.deleteAll();
        foundItemRepository.deleteAll();
        auditLogRepository.deleteAll();
        officerProfileRepository.deleteAll();
        officeRepository.deleteAll();
        categoryRepository.deleteAll();
        locationRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("Unauthenticated requests to /api/v1/found-items/public are rejected with 401")
    void publicFoundItems_RequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/v1/found-items/public"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/found-items/public/{id}", availableItem.getId()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Public browse excludes PENDING_HANDOVER and DISPOSED items and protects all private fields")
    void publicBrowse_ExcludesPendingAndSensitiveFields() throws Exception {
        mockMvc.perform(get("/api/v1/found-items/public")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(3))
                .andExpect(jsonPath("$.content[*].title",
                        containsInAnyOrder("Black Wallet", "Scientific Calculator", "Insulated Water Bottle")))
                .andExpect(jsonPath("$.content[*].title", everyItem(not("Pending Gold Ring"))))
                .andExpect(jsonPath("$.content[*].title", everyItem(not("Legacy Disposed Item"))))
                // Strictly verify sensitive fields are absent from DTO serialization
                .andExpect(jsonPath("$.content[0].finderName").doesNotExist())
                .andExpect(jsonPath("$.content[0].discoveredByUserId").doesNotExist())
                .andExpect(jsonPath("$.content[0].specificLocation").doesNotExist())
                .andExpect(jsonPath("$.content[0].officerNotes").doesNotExist())
                .andExpect(jsonPath("$.content[0].receivingOfficerName").doesNotExist())
                .andExpect(jsonPath("$.content[0].receivedByOfficerId").doesNotExist())
                .andExpect(jsonPath("$.content[0].designatedSecurityOfficeName").doesNotExist())
                .andExpect(jsonPath("$.content[0].linkedMatches").doesNotExist())
                .andExpect(jsonPath("$.content[?(@.id == '" + availableItem.getId() + "')].reportedByCurrentUser").value(containsInAnyOrder(false)));

        // Finder themselves gets reportedByCurrentUser=true cleanly without exposing identity to others
        mockMvc.perform(get("/api/v1/found-items/public/{id}", availableItem.getId())
                        .header("Authorization", "Bearer " + finderToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reportedByCurrentUser").value(true))
                .andExpect(jsonPath("$.finderName").doesNotExist())
                .andExpect(jsonPath("$.specificLocation").doesNotExist());

        // Pending or Disposed items return 404 on direct public ID lookup
        mockMvc.perform(get("/api/v1/found-items/public/{id}", pendingItem.getId())
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/found-items/public/{id}", disposedItem.getId())
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isNotFound());

        // Direct ID request to full private FoundItem endpoint remains forbidden for non-finder students
        mockMvc.perform(get("/api/v1/found-items/{id}", availableItem.getId())
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Public browse filters cleanly by query, category, location, and availability status")
    void publicBrowse_FilteringAndHandoverGateTransition() throws Exception {
        // Search by item title query
        mockMvc.perform(get("/api/v1/found-items/public")
                        .param("query", "Black Wallet")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Black Wallet"));

        // Search by location name (multi-field public search)
        mockMvc.perform(get("/api/v1/found-items/public")
                        .param("query", "University Library")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Black Wallet"));

        // Search by category name (multi-field public search)
        mockMvc.perform(get("/api/v1/found-items/public")
                        .param("query", "Electronics")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Scientific Calculator"));

        // Filter by category and status=AVAILABLE
        mockMvc.perform(get("/api/v1/found-items/public")
                        .param("categoryId", accessoriesCategory.getId().toString())
                        .param("status", "AVAILABLE")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.content[0].availabilityStatus").value("AVAILABLE"));

        // Officer confirms pending item handover -> immediately becomes publicly browsable
        mockMvc.perform(post("/api/v1/officer/found-items/{id}/confirm-handover", pendingItem.getId())
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ConfirmHandoverRequest("Checked and shelved"))))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/found-items/public/{id}", pendingItem.getId())
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Pending Gold Ring"))
                .andExpect(jsonPath("$.availabilityStatus").value("AVAILABLE"))
                .andExpect(jsonPath("$.officerNotes").doesNotExist());
    }

    @Test
    @DisplayName("Full lifecycle: Browse Found Item -> claim -> officer approval keeps CLAIM_PENDING -> physical collection sets RETURNED")
    void endToEnd_PublicFoundItemClaimAndPhysicalCollection() throws Exception {
        MockMultipartFile idCard = new MockMultipartFile("studentIdCard", "id.png", "image/png", "id-img".getBytes());
        MockMultipartFile proof = new MockMultipartFile("ownershipProof", "proof.png", "image/png", "proof-img".getBytes());

        String claimRes = mockMvc.perform(multipart("/api/v1/found-items/{id}/claims", availableItem.getId())
                        .file(idCard)
                        .file(proof)
                        .param("indexNumber", "230111X")
                        .param("ownershipDescription", "Black leather wallet with blue stitch inside coin pocket.")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        UUID claimId = UUID.fromString(objectMapper.readTree(claimRes).get("id").asText());

        // Another student (finder) cannot access the claimant's private claim or evidence
        mockMvc.perform(get("/api/v1/claims/{claimId}", claimId)
                        .header("Authorization", "Bearer " + finderToken))
                .andExpect(status().isNotFound());

        // Officer approves claim -> item becomes CLAIM_PENDING (NOT RETURNED)
        mockMvc.perform(post("/api/v1/officer/claims/{claimId}/approve", claimId)
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reviewNotes\":\"Verified student ID and stitch pattern.\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/found-items/public/{id}", availableItem.getId())
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availabilityStatus").value("CLAIM_PENDING"));

        // Officer confirms physical collection -> claim COMPLETED and item RETURNED
        mockMvc.perform(post("/api/v1/officer/claims/{claimId}/confirm-collection", claimId)
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ConfirmCollectionRequest("Signed logbook", null))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.claimStatus").value("COMPLETED"))
                .andExpect(jsonPath("$.itemAvailabilityStatus").value("RETURNED"));

        mockMvc.perform(get("/api/v1/found-items/public/{id}", availableItem.getId())
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availabilityStatus").value(is("RETURNED")));
    }
}
