import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminSystemConfigPage from '../pages/admin/AdminSystemConfigPage';
import { ReportFoundItemModal } from '../features/found-items/components/ReportFoundItemModal';
import { MyFoundReportCard } from '../features/found-items/components/MyFoundReportCard';
import PublicFoundItemsPage from '../pages/app/PublicFoundItemsPage';
import { SubmitClaimModal } from '../features/claims/components/SubmitClaimModal';
import ClaimsPage from '../pages/app/ClaimsPage';
import ProfilePage from '../pages/app/ProfilePage';
import OfficerDashboardPage from '../pages/officer/OfficerDashboardPage';
import { workflowService } from '../features/workflow/workflowService';
import { WorkflowProvider } from '../features/workflow/WorkflowContext';
import { adminService } from '../features/admin/services/adminService';
import { foundItemService } from '../features/found-items/services/foundItemService';
import { lostReportService } from '../features/lost-reports/services/lostReportService';
import { claimService } from '../features/claims/services/claimService';
import { reputationService } from '../features/reputation/services/reputationService';
import { officerService } from '../features/officer/services/officerService';
import { useAuth } from '../features/auth';
import { useCategories } from '../features/categories';
import { useLocations } from '../features/locations';
import { useSecurityOffice } from '../features/found-items/hooks/useSecurityOffice';
import { useProfile } from '../features/profile';
import type { FoundItemResponse } from '../features/found-items/types';

vi.mock('../features/workflow/workflowService', () => ({
  workflowService: {
    getActiveWorkflowMode: vi.fn(),
  },
}));

vi.mock('../features/admin/services/adminService', () => ({
  adminService: {
    getSystemConfig: vi.fn(),
    getWorkflowMode: vi.fn(),
    getWorkflowModeHistory: vi.fn(),
    switchWorkflowMode: vi.fn(),
  },
}));

vi.mock('../features/found-items/services/foundItemService', () => ({
  foundItemService: {
    reportFoundItem: vi.fn(),
    uploadImage: vi.fn(),
    browsePublicFoundItems: vi.fn(),
    getMyFoundReports: vi.fn(),
    confirmHandover: vi.fn(),
  },
  MAX_IMAGES_PER_ITEM: 5,
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  MAX_IMAGE_FILE_SIZE: 5 * 1024 * 1024,
  resolveImageUrl: (url?: string) => url || '',
}));

vi.mock('../features/lost-reports/services/lostReportService', () => ({
  lostReportService: {
    getMyLostReports: vi.fn(),
    getPublicLostReportById: vi.fn(),
  },
}));

vi.mock('../features/claims/services/claimService', () => ({
  claimService: {
    submitClaim: vi.fn(),
    submitClaimForMatch: vi.fn(),
    getMyClaims: vi.fn(),
    confirmStudentCollection: vi.fn(),
  },
  MAX_EVIDENCE_FILE_SIZE: 5 * 1024 * 1024,
  ALLOWED_EVIDENCE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
}));

vi.mock('../features/reputation/services/reputationService', () => ({
  reputationService: {
    getBalance: vi.fn(),
    getTransactions: vi.fn(),
  },
}));

vi.mock('../features/officer/services/officerService', () => ({
  officerService: {
    getDashboard: vi.fn(),
  },
}));

vi.mock('../features/auth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../features/categories', () => ({
  useCategories: vi.fn(),
}));

vi.mock('../features/locations', () => ({
  useLocations: vi.fn(),
}));

vi.mock('../features/found-items/hooks/useSecurityOffice', () => ({
  useSecurityOffice: vi.fn(),
}));

vi.mock('../features/profile', () => ({
  useProfile: vi.fn(),
}));

const NOW = '2026-02-01T10:00:00Z';

const BASE_OFFICE = {
  id: 'sec-1',
  name: 'University Security Office',
  campusLocation: 'Admin Building Ground Floor',
  contactEmail: 'security@uom.lk',
  contactPhone: '+94112650301',
  operatingHours: '08:00 - 18:00',
  active: true,
};

const BASE_CATEGORY = {
  id: 'cat-1',
  name: 'Electronics',
  description: 'Devices',
  active: true,
};

const BASE_LOCATION = {
  id: 'loc-1',
  name: 'Main Library',
  campusZone: 'Central',
  description: 'Central library',
  active: true,
};

describe('Configurable Workflow Modes (Mode 1 & Mode 2)', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(workflowService.getActiveWorkflowMode).mockResolvedValue({
      activeMode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
      modeTitle: 'Mode 2 – Student-Reported, Security-Office Collection',
      modeDescription: 'Offline security verification and student collection confirmation.',
      updatedAt: NOW,
      availableModes: [
        {
          mode: 'SECURITY_MANAGED',
          title: 'Mode 1 – Security-Managed',
          description: 'Officer verified custody.',
        },
        {
          mode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
          title: 'Mode 2 – Student-Reported, Security-Office Collection',
          description: 'Offline security verification.',
        },
      ],
    });

    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'user-1',
        fullName: 'Student Tester',
        email: 'student@uom.lk',
        role: 'STUDENT',
        status: 'ACTIVE',
      },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    } as unknown as ReturnType<typeof useAuth>);

    vi.mocked(useCategories).mockReturnValue({
      categories: [BASE_CATEGORY],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useCategories>);

    vi.mocked(useLocations).mockReturnValue({
      locations: [BASE_LOCATION],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useLocations>);

    vi.mocked(useSecurityOffice).mockReturnValue({
      office: BASE_OFFICE,
      isLoading: false,
      error: null,
    } as unknown as ReturnType<typeof useSecurityOffice>);
  });

  it('allows SUPER_ADMIN to switch workflow mode with confirmation modal and audit reason', async () => {
    vi.mocked(adminService.getSystemConfig).mockResolvedValue({
      activeWorkflowMode: 'SECURITY_MANAGED',
      unclaimedEscalationEnabled: false,
      unclaimedThresholdDays: 30,
      handoverReminderIntervalHours: 24,
      emailNotificationsEnabled: false,
      maxEmailRetries: 3,
      emailRetryDelaySeconds: 300,
      defaultHandoverPoints: 10,
      defaultCollectionPoints: 5,
      storageProvider: 'local',
      appBaseUrl: 'http://localhost:5173',
      notice: 'Active',
    });
    vi.mocked(adminService.getWorkflowMode).mockResolvedValue({
      activeMode: 'SECURITY_MANAGED',
      modeTitle: 'Mode 1 – Security-Managed',
      modeDescription: 'Officer verified custody.',
      updatedAt: NOW,
      availableModes: [
        {
          mode: 'SECURITY_MANAGED',
          title: 'Mode 1 – Security-Managed',
          description: 'Officer verified custody.',
        },
        {
          mode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
          title: 'Mode 2 – Student-Reported, Security-Office Collection',
          description: 'Offline security verification.',
        },
      ],
    });
    vi.mocked(adminService.getWorkflowModeHistory).mockResolvedValue({
      content: [],
      totalElements: 0,
      totalPages: 0,
      size: 10,
      number: 0,
      first: true,
      last: true,
      empty: true,
    });
    vi.mocked(adminService.switchWorkflowMode).mockResolvedValue({
      activeMode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
      modeTitle: 'Mode 2 – Student-Reported, Security-Office Collection',
      modeDescription: 'Offline security verification.',
      updatedAt: NOW,
      availableModes: [],
    });

    render(
      <MemoryRouter>
        <WorkflowProvider>
          <AdminSystemConfigPage />
        </WorkflowProvider>
      </MemoryRouter>
    );

    const switchButton = await screen.findByRole('button', { name: /Switch to This Mode/i });
    fireEvent.click(switchButton);

    expect(screen.getByText('Confirm Workflow Mode Switch')).toBeInTheDocument();

    const reasonInput = screen.getByLabelText(/Audit Reason/i);
    fireEvent.change(reasonInput, {
      target: { value: 'Enable student-reported security-office collection mode' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Confirm Mode Switch/i }));

    await waitFor(() => {
      expect(adminService.switchWorkflowMode).toHaveBeenCalledWith({
        workflowMode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
        reason: 'Enable student-reported security-office collection mode',
      });
    });
  });

  it('requires YES/NO handover status selection in Mode 2 ReportFoundItemModal and submits payload', async () => {
    const onSuccess = vi.fn();
    vi.mocked(foundItemService.reportFoundItem).mockResolvedValue({
      id: 'found-mode2-1',
      title: 'Blue Umbrella',
      description: 'Found near main gate',
      categoryId: 'cat-1',
      categoryName: 'Electronics',
      locationId: 'loc-1',
      locationName: 'Main Library',
      foundAt: NOW,
      handoverStatus: 'WITH_FINDER',
      availabilityStatus: 'UNAVAILABLE',
      workflowMode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
      designatedSecurityOfficeId: 'sec-1',
      designatedSecurityOfficeName: 'University Security Office',
      images: [],
      createdAt: NOW,
      updatedAt: NOW,
    });

    render(
      <MemoryRouter>
        <WorkflowProvider>
          <ReportFoundItemModal isOpen={true} onClose={vi.fn()} onSuccess={onSuccess} />
        </WorkflowProvider>
      </MemoryRouter>
    );

    await screen.findByText(/Have you handed over this item to the University Security Office\?/i);

    fireEvent.change(screen.getByLabelText(/Item Title/i), { target: { value: 'Blue Umbrella' } });
    fireEvent.change(screen.getByLabelText(/Category \*/i), { target: { value: 'cat-1' } });
    fireEvent.change(screen.getByLabelText(/Campus Location Where Found/i), {
      target: { value: 'loc-1' },
    });
    fireEvent.change(screen.getByLabelText(/Description \*/i), {
      target: { value: 'Navy blue foldable umbrella left near entrance' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Submit Found Report/i }));
    expect(
      await screen.findByText(/Please indicate whether you have already handed this item over/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText(/No, I still have the item/i));
    fireEvent.click(screen.getByRole('button', { name: /Submit Found Report/i }));

    await waitFor(() => {
      expect(foundItemService.reportFoundItem).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Blue Umbrella',
          handedOver: false,
        })
      );
    });
    expect(await screen.findByText(/Next Step: Hand Over Within 7 Days/i)).toBeInTheDocument();
  });

  it('shows Still with Finder, Confirm Handover action, and Overdue 7-Day Policy badge on MyFoundReportCard', async () => {
    const onConfirmHandover = vi.fn().mockResolvedValue(undefined);
    const withFinderReport: FoundItemResponse = {
      id: 'f-1',
      title: 'Casio Scientific Calculator',
      description: 'Found inside lab 2',
      categoryId: 'cat-1',
      categoryName: 'Electronics',
      locationId: 'loc-1',
      locationName: 'Main Library',
      foundAt: NOW,
      handoverStatus: 'WITH_FINDER',
      availabilityStatus: 'AVAILABLE',
      workflowMode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
      designatedSecurityOfficeId: 'sec-1',
      designatedSecurityOfficeName: 'University Security Office',
      activeClaimsCount: 2,
      reservedPoints: 0,
      creditedPoints: 0,
      images: [],
      createdAt: NOW,
      updatedAt: NOW,
    };

    const overdueReport: FoundItemResponse = {
      ...withFinderReport,
      id: 'f-2',
      title: 'Lost Keys',
      handoverStatus: 'OVERDUE',
      availabilityStatus: 'UNAVAILABLE',
    };

    const { rerender } = render(
      <MyFoundReportCard report={withFinderReport} onConfirmHandover={onConfirmHandover} />
    );

    expect(screen.getByText('Still with Finder')).toBeInTheDocument();
    expect(screen.getByText('Publicly Listed')).toBeInTheDocument();
    expect(screen.queryByText('Hidden from Public')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Confirm Handover/i }));
    expect(
      screen.getByText(/Please confirm that you have physically handed this item over to the University Security Office/i)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Yes, Handed Over/i }));

    await waitFor(() => {
      expect(onConfirmHandover).toHaveBeenCalledWith('f-1');
    });

    rerender(<MyFoundReportCard report={overdueReport} onConfirmHandover={onConfirmHandover} />);
    expect(screen.getByText('Overdue (7-Day Policy)')).toBeInTheDocument();
  });

  it('shows WITH_FINDER and CLAIMED items in PublicFoundItemsPage under Mode 2 and opens SubmitClaimModal cleanly', async () => {
    vi.mocked(foundItemService.browsePublicFoundItems).mockResolvedValue({
      content: [
        {
          id: 'pub-wf',
          title: 'Blue Watch',
          categoryId: 'cat-1',
          categoryName: 'Accessories',
          description: 'Still with finder near gym',
          locationId: 'loc-1',
          locationName: 'Sports Complex',
          foundAt: NOW,
          availabilityStatus: 'AVAILABLE',
          handoverStatus: 'WITH_FINDER',
          workflowMode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
          imageUrls: [],
          reportedByCurrentUser: false,
          createdAt: NOW,
          colour: 'Blue',
        },
        {
          id: 'pub-2',
          title: 'Silver Keychain',
          categoryId: 'cat-1',
          categoryName: 'Accessories',
          description: 'Found at canteen table',
          locationId: 'loc-1',
          locationName: 'Main Canteen',
          foundAt: NOW,
          availabilityStatus: 'CLAIMED',
          handoverStatus: 'SELF_CONFIRMED',
          workflowMode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
          imageUrls: [],
          reportedByCurrentUser: false,
          createdAt: NOW,
          colour: 'Silver',
          brandModel: 'Unbranded',
          activeClaimsCount: 2,
        },
      ],
      totalElements: 2,
      totalPages: 1,
      size: 12,
      number: 0,
      first: true,
      last: true,
      empty: false,
    });
    vi.mocked(lostReportService.getMyLostReports).mockResolvedValue({
      content: [],
      totalElements: 0,
      totalPages: 0,
      size: 50,
      number: 0,
      first: true,
      last: true,
      empty: true,
    });

    render(
      <MemoryRouter>
        <WorkflowProvider>
          <PublicFoundItemsPage />
        </WorkflowProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Blue Watch')).toBeInTheDocument();
    expect(screen.getAllByText('Still with Finder').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Silver Keychain')).toBeInTheDocument();
    expect(screen.getAllByText(/Claimed/i).length).toBeGreaterThanOrEqual(1);

    const claimBtns = screen.getAllByRole('button', { name: /This Is My Item/i });
    fireEvent.click(claimBtns[0]);

    expect(await screen.findByText('Claim Found Item')).toBeInTheDocument();
    expect(screen.getByText(/University Index Number \(Recommended\)/i)).toBeInTheDocument();
  });

  it('allows Mode 2 SubmitClaimModal submission with optional files and Lost Report link', async () => {
    vi.mocked(lostReportService.getMyLostReports).mockResolvedValue({
      content: [
        {
          id: 'lost-99',
          title: 'My Lost Sony Headphones',
          description: 'Lost in library',
          category: BASE_CATEGORY,
          location: BASE_LOCATION,
          designatedSecurityOffice: BASE_OFFICE,
          lostAt: NOW,
          status: 'ACTIVE',
          workflowMode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
          images: [],
          createdAt: NOW,
          updatedAt: NOW,
        },
      ],
      totalElements: 1,
      totalPages: 1,
      size: 50,
      number: 0,
      first: true,
      last: true,
      empty: false,
    });
    vi.mocked(claimService.submitClaim).mockResolvedValue({
      id: 'claim-m2-1',
      foundItemId: 'pub-2',
      foundItemTitle: 'Silver Keychain',
      designatedSecurityOfficeId: 'sec-1',
      designatedSecurityOfficeName: 'University Security Office',
      workflowMode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
      foundItemHandoverStatus: 'SELF_CONFIRMED',
      claimant: {
        id: 'user-1',
        fullName: 'Student Tester',
        email: 'student@uom.lk',
        indexNumber: '220001A',
      },
      ownershipDescription: 'It has three small brass rings and a red tag.',
      status: 'PENDING',
      evidence: [],
      submittedAt: NOW,
      createdAt: NOW,
      updatedAt: NOW,
    });

    const onSuccess = vi.fn();
    render(
      <MemoryRouter>
        <WorkflowProvider>
          <SubmitClaimModal
            itemId="pub-2"
            itemTitle="Silver Keychain"
            itemWorkflowMode="STUDENT_REPORTED_SECURITY_COLLECTION"
            itemHandoverStatus="SELF_CONFIRMED"
            isOpen={true}
            onClose={vi.fn()}
            onSuccess={onSuccess}
          />
        </WorkflowProvider>
      </MemoryRouter>
    );

    await screen.findByText(/My Lost Sony Headphones/i);
    fireEvent.change(screen.getByPlaceholderText('e.g. 210001A'), { target: { value: '220001A' } });
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'lost-99' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Explain why this item belongs to you/i), {
      target: { value: 'It has three small brass rings and a red tag.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Submit Ownership Claim/i }));

    await waitFor(() => {
      expect(claimService.submitClaim).toHaveBeenCalledWith(
        'pub-2',
        expect.objectContaining({
          lostReportId: 'lost-99',
          intendedCollection: true,
        })
      );
    });
    expect(onSuccess).toHaveBeenCalled();
  });

  it('handles I Have Collected My Item confirmation and NOT_FULFILLED status on ClaimsPage', async () => {
    vi.mocked(claimService.getMyClaims).mockResolvedValue({
      content: [
        {
          id: 'c-active',
          foundItemId: 'f-active',
          foundItemTitle: 'Black Watch',
          status: 'PENDING',
          workflowMode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
          foundItemHandoverStatus: 'SELF_CONFIRMED',
          submittedAt: NOW,
        },
        {
          id: 'c-closed',
          foundItemId: 'f-closed',
          foundItemTitle: 'Wallet',
          status: 'NOT_FULFILLED',
          workflowMode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
          foundItemHandoverStatus: 'SELF_CONFIRMED',
          submittedAt: NOW,
        },
      ],
      totalElements: 2,
      totalPages: 1,
      size: 12,
      number: 0,
      first: true,
      last: true,
      empty: false,
    });
    vi.mocked(claimService.confirmStudentCollection).mockResolvedValue({
      collectionId: 'col-1',
      claimId: 'c-active',
      claimStatus: 'COMPLETED',
      foundItemId: 'f-active',
      itemAvailabilityStatus: 'COMPLETED',
      pointsAwarded: 10,
      collectedAt: NOW,
    });

    render(
      <MemoryRouter>
        <WorkflowProvider>
          <ClaimsPage />
        </WorkflowProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Black Watch')).toBeInTheDocument();
    expect(screen.getAllByText('Not Fulfilled').length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /I Have Collected My Item/i }));
    const confirmButtons = screen.getAllByRole('button', { name: /I Have Collected My Item/i });
    fireEvent.click(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => {
      expect(claimService.confirmStudentCollection).toHaveBeenCalledWith('c-active');
    });
  });

  it('displays Reserved and Credited reputation points on ProfilePage and Mode 2 banner on OfficerDashboardPage', async () => {
    vi.mocked(useProfile).mockReturnValue({
      profile: {
        id: 'user-1',
        fullName: 'Student Tester',
        email: 'student@uom.lk',
        role: 'STUDENT',
        status: 'ACTIVE',
        createdAt: NOW,
      },
      isLoading: false,
      isSaving: false,
      error: null,
      saveError: null,
      saveSuccess: false,
      fetchProfile: vi.fn(),
      updateProfile: vi.fn(),
      clearSaveStatus: vi.fn(),
    } as unknown as ReturnType<typeof useProfile>);

    vi.mocked(reputationService.getBalance).mockResolvedValue({
      userId: 'user-1',
      currentBalance: 10,
      reservedBalance: 15,
      totalEarned: 25,
      totalTransactions: 2,
    });
    vi.mocked(reputationService.getTransactions).mockResolvedValue({
      content: [
        {
          id: 'tx-res',
          points: 15,
          transactionType: 'FOUND_ITEM_HANDOVER',
          status: 'RESERVED',
          description: 'Reserved handover reward for Umbrella',
          createdAt: NOW,
        },
      ],
      totalElements: 1,
      totalPages: 1,
      size: 10,
      number: 0,
      first: true,
      last: true,
      empty: false,
    });

    const { unmount } = render(
      <MemoryRouter>
        <WorkflowProvider>
          <ProfilePage />
        </WorkflowProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('10 pts')).toBeInTheDocument();
    expect(screen.getByText('15 pts')).toBeInTheDocument();
    expect(screen.getByText('Points Reserved')).toBeInTheDocument();
    expect(screen.getByText('15 pts reserved')).toBeInTheDocument();

    unmount();

    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'off-1',
        fullName: 'Security Officer',
        email: 'officer@uom.lk',
        role: 'SECURITY_OFFICER',
        status: 'ACTIVE',
      },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    } as unknown as ReturnType<typeof useAuth>);

    vi.mocked(officerService.getDashboard).mockResolvedValue({
      availableItems: 4,
      pendingHandovers: 1,
      pendingClaims: 2,
      pendingCollection: 1,
      returnedItems: 5,
      activeLostReports: 3,
      unclaimedItems: 0,
      officeId: 'sec-1',
      officeName: 'University Security Office',
    });

    render(
      <MemoryRouter>
        <WorkflowProvider>
          <OfficerDashboardPage />
        </WorkflowProvider>
      </MemoryRouter>
    );

    expect(
      await screen.findByText(/Student-Reported Collection Mode \(Mode 2\) Is Active/i)
    ).toBeInTheDocument();
  });
});
