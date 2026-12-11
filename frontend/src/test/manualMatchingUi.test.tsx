import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PublicLostItemsPage } from '@/pages/app/PublicLostItemsPage';
import { MyFoundReportsPage } from '@/pages/app/MyFoundReportsPage';
import { lostReportService } from '@/features/lost-reports/services/lostReportService';
import { foundItemService } from '@/features/found-items/services/foundItemService';
import { matchService } from '@/features/matches/services/matchService';
import { categoryService } from '@/features/categories/services/categoryService';
import { locationService } from '@/features/locations/services/locationService';
import { resetCategoryCache } from '@/features/categories/hooks/useCategories';
import { resetLocationCache } from '@/features/locations/hooks/useLocations';
import { resetSecurityOfficeCache } from '@/features/found-items/hooks/useSecurityOffice';
import type { PublicLostItemResponse } from '@/features/lost-reports/types';
import type { FoundItemResponse } from '@/features/found-items/types';
import type { Page } from '@/types/api';

vi.mock('@/features/lost-reports/services/lostReportService', async () => {
  const actual = await vi.importActual<typeof import('@/features/lost-reports/services/lostReportService')>(
    '@/features/lost-reports/services/lostReportService'
  );
  return {
    ...actual,
    lostReportService: {
      ...actual.lostReportService,
      browsePublicLostItems: vi.fn(),
      getPublicLostReportById: vi.fn(),
    },
  };
});

vi.mock('@/features/found-items/services/foundItemService', async () => {
  const actual = await vi.importActual<typeof import('@/features/found-items/services/foundItemService')>(
    '@/features/found-items/services/foundItemService'
  );
  return {
    ...actual,
    foundItemService: {
      ...actual.foundItemService,
      getMyFoundReports: vi.fn(),
      reportFoundItem: vi.fn(),
      getCentralSecurityOffice: vi.fn(),
    },
  };
});

vi.mock('@/features/matches/services/matchService', () => ({
  matchService: {
    createManualMatch: vi.fn(),
    getMyMatches: vi.fn(),
    getMatchById: vi.fn(),
  },
}));

vi.mock('@/features/categories/services/categoryService', () => ({
  categoryService: {
    getActiveCategories: vi.fn(),
  },
}));

vi.mock('@/features/locations/services/locationService', () => ({
  locationService: {
    getActiveLocations: vi.fn(),
  },
}));

describe('Manual Lost & Found Matching Workflow UI', () => {
  const lostItem: PublicLostItemResponse = {
    id: 'lost-pub-10',
    title: 'Wireless Headphones',
    description: 'Black over-ear headphones lost around reading hall',
    categoryId: 'cat-1',
    categoryName: 'Electronics',
    locationId: 'loc-1',
    locationName: 'University Library',
    lostAt: '2026-12-08T10:00:00Z',
    status: 'ACTIVE',
    imageUrls: [],
    createdAt: '2026-12-08T11:00:00Z',
  };

  const pendingFoundItem: FoundItemResponse = {
    id: 'found-10',
    title: 'Black Audio Headset',
    description: 'Found near study tables in library',
    categoryId: 'cat-1',
    categoryName: 'Electronics',
    locationId: 'loc-1',
    locationName: 'University Library',
    specificLocation: '2nd Floor',
    foundAt: '2026-12-08T12:00:00Z',
    designatedSecurityOfficeId: 'off-1',
    designatedSecurityOfficeName: 'Central Security Office',
    handoverStatus: 'PENDING',
    availabilityStatus: 'UNAVAILABLE',
    images: [],
    linkedMatches: [],
    createdAt: '2026-12-08T12:15:00Z',
    updatedAt: '2026-12-08T12:15:00Z',
  };

  const emptyPage: Page<FoundItemResponse> = {
    content: [],
    totalElements: 0,
    totalPages: 0,
    size: 20,
    number: 0,
    first: true,
    last: true,
    empty: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    resetCategoryCache();
    resetLocationCache();
    resetSecurityOfficeCache();

    vi.mocked(categoryService.getActiveCategories).mockResolvedValue([
      { id: 'cat-1', name: 'Electronics', description: '', active: true },
    ]);
    vi.mocked(locationService.getActiveLocations).mockResolvedValue([
      { id: 'loc-1', name: 'University Library', campusZone: 'Central', active: true },
    ]);
    vi.mocked(foundItemService.getCentralSecurityOffice).mockResolvedValue({
      id: 'off-1',
      name: 'Central Security Office',
      campusLocation: 'Admin Building Room 102',
      contactEmail: 'sec@uom.lk',
      contactPhone: '+94112650000',
      operatingHours: '24/7',
      active: true,
    });
    vi.mocked(lostReportService.browsePublicLostItems).mockResolvedValue({
      content: [lostItem],
      totalElements: 1,
      totalPages: 1,
      size: 12,
      number: 0,
      first: true,
      last: true,
      empty: false,
    });
    vi.mocked(lostReportService.getPublicLostReportById).mockResolvedValue(lostItem);
  });

  it('links an existing Found Report via "I Found Something Similar" and shows Awaiting Handover confirmation', async () => {
    const user = userEvent.setup();
    vi.mocked(foundItemService.getMyFoundReports).mockResolvedValue({
      ...emptyPage,
      content: [pendingFoundItem],
      totalElements: 1,
      totalPages: 1,
      empty: false,
    });
    vi.mocked(matchService.createManualMatch).mockResolvedValue({
      matchId: 'match-10',
      foundItemId: 'found-10',
      lostReportId: 'lost-pub-10',
      lostReportTitle: 'Wireless Headphones',
      lostItemCategoryName: 'Electronics',
      lostItemLocationName: 'University Library',
      lostAt: '2026-12-08T10:00:00Z',
      matchSource: 'MANUAL',
      matchStatus: 'AWAITING_HANDOVER',
      createdAt: '2026-12-08T13:00:00Z',
      verifiedByHandoverAt: null,
    });

    render(
      <MemoryRouter>
        <PublicLostItemsPage />
      </MemoryRouter>
    );

    await screen.findByText('Wireless Headphones');
    await user.click(screen.getByRole('button', { name: /I Found Something Similar/i }));

    expect(await screen.findByText(/Select One of Your Eligible Found Reports/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Submit Potential Match/i }));

    await waitFor(() => {
      expect(matchService.createManualMatch).toHaveBeenCalledWith({
        lostReportId: 'lost-pub-10',
        foundItemId: 'found-10',
      });
    });

    expect(await screen.findByText(/Potential Match Submitted/i)).toBeInTheDocument();
    expect(screen.getByText(/only be notified after you physically hand over the item/i)).toBeInTheDocument();
  });

  it('preserves lostReportId when navigating to Report Found Item and submits atomic manual link', async () => {
    const user = userEvent.setup();
    vi.mocked(foundItemService.getMyFoundReports).mockResolvedValue(emptyPage);
    vi.mocked(foundItemService.reportFoundItem).mockResolvedValue({
      ...pendingFoundItem,
      linkedMatches: [
        {
          matchId: 'match-99',
          foundItemId: 'found-10',
          lostReportId: 'lost-pub-10',
          lostReportTitle: 'Wireless Headphones',
          lostItemCategoryName: 'Electronics',
          lostItemLocationName: 'University Library',
          lostAt: '2026-12-08T10:00:00Z',
          matchSource: 'MANUAL',
          matchStatus: 'AWAITING_HANDOVER',
          createdAt: '2026-12-08T13:00:00Z',
          verifiedByHandoverAt: null,
        },
      ],
    });

    render(
      <MemoryRouter initialEntries={['/browse-lost-items']}>
        <Routes>
          <Route path="/browse-lost-items" element={<PublicLostItemsPage />} />
          <Route path="/found-reports/new" element={<MyFoundReportsPage initialOpenCreate />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByText('Wireless Headphones');
    await user.click(screen.getByRole('button', { name: /I Found Something Similar/i }));

    const reportNewBtn = await screen.findByRole('button', { name: /Report Found Item & Link/i });
    await user.click(reportNewBtn);

    expect(await screen.findByText(/Manual Potential Match Linked: "Wireless Headphones"/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Item Title \/ Name \*/i), 'Black Wireless Headset');
    await user.type(screen.getByLabelText(/Description \*/i), 'Found near table 4 in reading room');
    await user.selectOptions(screen.getByLabelText(/Category \*/i), 'cat-1');
    await user.selectOptions(screen.getByLabelText(/Campus Location Where Found \*/i), 'loc-1');

    await user.click(screen.getByRole('button', { name: /Submit Found Report/i }));

    await waitFor(() => {
      expect(foundItemService.reportFoundItem).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Black Wireless Headset',
          linkedLostReportId: 'lost-pub-10',
        })
      );
    });

    expect(await screen.findByText(/Potential Match Submitted \(Awaiting Handover Verification\)/i)).toBeInTheDocument();
  });
});
