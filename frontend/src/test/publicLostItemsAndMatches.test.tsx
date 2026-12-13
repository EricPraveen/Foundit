import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { PublicLostItemsPage } from '@/pages/app/PublicLostItemsPage';
import { PotentialMatchesPage } from '@/pages/app/PotentialMatchesPage';
import { lostReportService } from '@/features/lost-reports/services/lostReportService';
import { matchService } from '@/features/matches/services/matchService';
import { categoryService } from '@/features/categories/services/categoryService';
import { locationService } from '@/features/locations/services/locationService';
import { resetCategoryCache } from '@/features/categories/hooks/useCategories';
import { resetLocationCache } from '@/features/locations/hooks/useLocations';
import type { PublicLostItemResponse } from '@/features/lost-reports/types';
import type { MatchResponse } from '@/features/matches/types';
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
    },
  };
});

vi.mock('@/features/matches/services/matchService', () => ({
  matchService: {
    getMyMatches: vi.fn(),
    getMatchById: vi.fn(),
    createManualMatch: vi.fn(),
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

describe('Browse Lost Items & Potential Matches', () => {
  const mockPublicLostItems: PublicLostItemResponse[] = [
    {
      id: 'lost-pub-1',
      title: 'Casio Scientific Calculator',
      description: 'Grey fx-991EX calculator lost near lecture hall',
      categoryId: 'cat-1',
      categoryName: 'Electronics',
      locationId: 'loc-1',
      locationName: 'Civil Complex',
      lostAt: '2026-11-15T10:00:00Z',
      status: 'ACTIVE',
      imageUrls: ['/api/v1/storage/lost-reports/calc.jpg'],
      createdAt: '2026-11-15T11:00:00Z',
    },
  ];

  const mockLostPage: Page<PublicLostItemResponse> = {
    content: mockPublicLostItems,
    totalElements: 1,
    totalPages: 1,
    size: 12,
    number: 0,
    first: true,
    last: true,
    empty: false,
  };

  const mockMatchesPage: Page<MatchResponse> = {
    content: [
      {
        id: 'match-1',
        lostReportId: 'lost-mine-1',
        lostReportTitle: 'Black Sony Headphones',
        relevance: 'HIGH',
        matchScore: 92,
        matchReasons: ['Same category (Electronics)', 'Similar item name/keywords', 'Same campus location (Main Library)'],
        status: 'POTENTIAL_MATCH',
        canClaim: true,
        claimId: null,
        matchedItem: {
          title: 'Black Wireless Sony Headphones',
          description: 'Matte black Sony headphones turned in at Security Desk',
          categoryId: 'cat-1',
          categoryName: 'Electronics',
          locationId: 'loc-2',
          locationName: 'Main Library',
          foundAt: '2026-11-16T09:00:00Z',
          availabilityStatus: 'AVAILABLE',
        },
        createdAt: '2026-11-16T10:00:00Z',
        updatedAt: '2026-11-16T10:00:00Z',
      },
    ],
    totalElements: 1,
    totalPages: 1,
    size: 12,
    number: 0,
    first: true,
    last: true,
    empty: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    resetCategoryCache();
    resetLocationCache();

    vi.mocked(categoryService.getActiveCategories).mockResolvedValue([
      { id: 'cat-1', name: 'Electronics', description: '', active: true },
    ]);
    vi.mocked(locationService.getActiveLocations).mockResolvedValue([
      { id: 'loc-1', name: 'Civil Complex', campusZone: 'Academic', active: true },
      { id: 'loc-2', name: 'Main Library', campusZone: 'Central', active: true },
    ]);
    vi.mocked(lostReportService.browsePublicLostItems).mockResolvedValue(mockLostPage);
    vi.mocked(matchService.getMyMatches).mockResolvedValue(mockMatchesPage);
  });

  it('Browse Lost Items renders anonymized reports, supports filtering, and opens safe detail modal', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PublicLostItemsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Casio Scientific Calculator')).toBeInTheDocument();
    });

    expect(screen.getAllByText('Civil Complex').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Personal contact details stay hidden/i)).toBeInTheDocument();

    // Filter by search keyword
    const searchInput = screen.getByLabelText('Search lost items');
    await user.type(searchInput, 'Calculator');

    await waitFor(() => {
      expect(lostReportService.browsePublicLostItems).toHaveBeenCalledWith(
        expect.objectContaining({ query: 'Calculator' })
      );
    });

    // Open anonymized detail modal
    await user.click(screen.getByRole('button', { name: /View Details/i }));
    expect(await screen.findByText(/Reporter contact details are kept private/i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /I Found Something Similar/i }).length).toBeGreaterThanOrEqual(1);
  });

  it('Potential Matches renders safe matched item details, relevance badge, and ownership verification warning', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PotentialMatchesPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Black Wireless Sony Headphones')).toBeInTheDocument();
    });

    expect(screen.getByText(/High Relevance \(92%\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Same category \(Electronics\)/i)).toBeInTheDocument();

    // View details modal shows notice that match is not automatic ownership proof
    await user.click(screen.getByRole('button', { name: /View Match Details/i }));
    expect(
      await screen.findByText(/This is a suggested match\. Please submit a claim with your ownership details/i)
    ).toBeInTheDocument();
  });
});
