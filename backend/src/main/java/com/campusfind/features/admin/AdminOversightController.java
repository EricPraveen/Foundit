package com.campusfind.features.admin;

import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.domain.workflow.WorkflowMode;
import com.campusfind.features.admin.dto.AdminOversightSummaryResponse;
import com.campusfind.features.admin.dto.AdminOverrideCompleteRequest;
import com.campusfind.features.admin.dto.AdminResolveOverdueRequest;
import com.campusfind.features.item.dto.FoundItemResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/oversight")
@Tag(name = "Administrative Oversight", description = "Super Admin oversight across Mode 1 and Mode 2 reports, claims, overdue handovers, points, and audited overrides")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class AdminOversightController {

    private final AdminOversightService adminOversightService;

    public AdminOversightController(AdminOversightService adminOversightService) {
        this.adminOversightService = adminOversightService;
    }

    @GetMapping("/summary")
    @Operation(summary = "Get platform-wide oversight metrics", description = "Returns aggregate counts across both workflow modes including items with finders, overdue handovers, active/completed claims, and reserved vs credited points.")
    public ResponseEntity<AdminOversightSummaryResponse> getSummary() {
        return ResponseEntity.ok(adminOversightService.getOversightSummary());
    }

    @GetMapping("/reports")
    @Operation(summary = "List found item reports for administrative oversight", description = "Retrieves filterable found item reports across both modes including overdue items and unclaimed escalations.")
    public ResponseEntity<Page<FoundItemResponse>> listReports(
            @RequestParam(required = false) WorkflowMode workflowMode,
            @RequestParam(required = false) HandoverStatus handoverStatus,
            @RequestParam(required = false) ItemAvailabilityStatus availabilityStatus,
            @RequestParam(defaultValue = "false") boolean attentionOnly,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 50)), Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(adminOversightService.listOversightFoundItems(
                workflowMode, handoverStatus, availabilityStatus, attentionOnly, query, pageable));
    }

    @PostMapping("/found-items/{id}/override-complete")
    @Operation(summary = "Audited completion override", description = "Allows Super Admin to complete an exceptional case with a mandatory audit reason without fabricating officer verification.")
    public ResponseEntity<FoundItemResponse> overrideComplete(
            @PathVariable UUID id,
            Principal principal,
            @Valid @RequestBody AdminOverrideCompleteRequest request) {
        return ResponseEntity.ok(adminOversightService.overrideCompleteFoundItem(id, principal.getName(), request));
    }

    @PostMapping("/found-items/{id}/resolve-overdue")
    @Operation(summary = "Resolve overdue handover report", description = "Allows Super Admin to resolve a 7-day overdue Mode 2 found item report with an audited reason.")
    public ResponseEntity<FoundItemResponse> resolveOverdue(
            @PathVariable UUID id,
            Principal principal,
            @Valid @RequestBody AdminResolveOverdueRequest request) {
        return ResponseEntity.ok(adminOversightService.resolveOverdueFoundItem(id, principal.getName(), request));
    }
}
