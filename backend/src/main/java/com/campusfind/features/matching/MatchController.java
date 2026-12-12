package com.campusfind.features.matching;

import com.campusfind.features.claim.ClaimService;
import com.campusfind.features.claim.dto.ClaimResponse;
import com.campusfind.features.matching.dto.CreateManualMatchRequest;
import com.campusfind.features.matching.dto.LinkedMatchInfo;
import com.campusfind.features.matching.dto.MatchResponse;
import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.security.Principal;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/matches")
@Tag(name = "Potential Matches", description = "Owner-scoped rule-based matching between Lost Reports and Available Found Items")
@SecurityRequirement(name = "bearerAuth")
public class MatchController {

    private final MatchingService matchingService;
    private final ClaimService claimService;

    public MatchController(MatchingService matchingService, ClaimService claimService) {
        this.matchingService = matchingService;
        this.claimService = claimService;
    }

    @PostMapping("/manual")
    @Operation(
            summary = "Manually link a Found Item report to an active Lost Item report",
            description = "Allows an authenticated finder to manually associate their eligible Found Item report with an anonymized Lost Item report. Owner notification is deferred until officer handover confirmation."
    )
    public ResponseEntity<LinkedMatchInfo> createManualMatch(
            Principal principal,
            @Valid @RequestBody CreateManualMatchRequest request) {
        LinkedMatchInfo created = matchingService.createManualMatch(
                principal.getName(), request.lostReportId(), request.foundItemId());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    @Operation(summary = "Get my potential matches", description = "Retrieves verified potential matches for lost reports owned by the authenticated student.")
    public ResponseEntity<Page<MatchResponse>> getMyMatches(
            Principal principal,
            @RequestParam(required = false) UUID lostReportId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 50));
        Pageable pageable = PageRequest.of(safePage, safeSize);
        return ResponseEntity.ok(matchingService.getMyMatches(principal.getName(), lostReportId, pageable));
    }

    @GetMapping("/{matchId}")
    @Operation(summary = "Get potential match details", description = "Retrieves safe match details for a lost report owned by the authenticated student. Returns 404 for non-owners.")
    public ResponseEntity<MatchResponse> getMatchById(
            @PathVariable UUID matchId,
            Principal principal) {
        return ResponseEntity.ok(matchingService.getMyMatchById(matchId, principal.getName()));
    }

    @PostMapping(value = "/{matchId}/claims", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Submit a claim against a potential match", description = "Allows only the Lost Report owner to submit a formal ownership claim against an eligible matched item.")
    public ResponseEntity<ClaimResponse> submitClaimForMatch(
            @PathVariable UUID matchId,
            Principal principal,
            @RequestParam(value = "indexNumber", required = false) String indexNumber,
            @RequestParam("ownershipDescription") String ownershipDescription,
            @RequestParam(value = "intendedCollection", defaultValue = "true") boolean intendedCollection,
            @Parameter(description = "University Student ID Card image (required in Mode 1, optional in Mode 2)")
            @RequestPart(value = "studentIdCard", required = false) MultipartFile studentIdCard,
            @Parameter(description = "Proof of ownership document or photo (required in Mode 1, optional in Mode 2)")
            @RequestPart(value = "ownershipProof", required = false) MultipartFile ownershipProof,
            @Parameter(description = "Optional additional supporting proof (JPEG, PNG, WebP, PDF up to 5MB)")
            @RequestPart(value = "additionalProof", required = false) MultipartFile additionalProof) {
        ClaimResponse response = claimService.submitClaimForMatch(
                matchId,
                principal.getName(),
                indexNumber,
                ownershipDescription,
                intendedCollection,
                studentIdCard,
                ownershipProof,
                additionalProof
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
