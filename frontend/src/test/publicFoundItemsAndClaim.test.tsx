import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { PublicFoundItemsPage } from '@/pages/app/PublicFoundItemsPage';
import { foundItemService } from '@/features/found-items/services/foundItemService';
import { categoryService } from '@/features/categories/services/categoryService';
import { locationService } from '@/features/locations/services/locationService';
import { resetCategoryCache } from '@/features/categories/hooks/useCategories';
import { resetLocationCache } from '@/features/locations/hooks/useLocations';
import type { PublicFoundItemResponse } from '@/features/found-items/types';
import type { Page } from '@/types/api';

vi.mock('@/features/found-items/services/foundItemService', async () => {
  const actual = await vi.importActual<typeof import('@/features/found-items/services/foundItemService')>(
    '@/features/found-items/services/foundItemService'
  );
  return {
    ...actual,
    foundItemService: {
      ...actual.foundItemService,
      browsePublicFoundItems: vi.fn(),
    },
  };
});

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

describe('Browse Found Items Privacy-Protected Discovery & Claim Action', () => {
  const mockPublicFoundItems: PublicFoundItemResponse[] = [
    {
      id: 'found-pub-1',
      title: 'Black Wallet',
      description: 'Plain black leather wallet found near library entrance.',
      categoryId: 'cat-1',
      categoryName: 'Wallets & Keys',
      locationId: 'loc-1',
      locationName: 'University Library',
      foundAt: '2026-12-10T09:00:00Z',
      availabilityStatus: 'AVAILABLE',
      imageUrls: [],
      reportedByCurrentUser: false,
      createdAt: '2026-12-10T10:00:00Z',
    },
    {
      id: 'found-pub-2',
      title: 'Scientific Calculator',
      description: 'Dark scientific calculator handed in at Security Desk.',
      categoryId: 'cat-2',
      categoryName: 'Electronics',
      locationId: 'loc-2',
      locationName: 'Main Lecture Hall',
      foundAt: '2026-12-09T14:00:00Z',
      availabilityStatus: 'CLAIM_PENDING',
      imageUrls: [],
      reportedByCurrentUser: false,
      createdAt: '2026-12-09T15:00:00Z',
    },
    {
      id: 'found-pub-3',
      title: 'Water Bottle',
      description: 'Steel water bottle recovered by owner.',
      categoryId: 'cat-1',
      categoryName: 'Wallets & Keys',
      locationId: 'loc-1',
      locationName: 'University Library',
      foundAt: '2026-12-08T11:00:00Z',
      availabilityStatus: 'RETURNED',
      imageUrls: [],
      reportedByCurrentUser: true,
      createdAt: '2026-12-08T12:00:00Z',
    },
  ];

  const pageResponse: Page<PublicFoundItemResponse> = {
    content: mockPublicFoundItems,
    totalElements: 3,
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
      { id: 'cat-1', name: 'Wallets & Keys', description: 'Personal', active: true },
      { id: 'cat-2', name: 'Electronics', description: 'Tech', active: true },
    ]);
    vi.mocked(locationService.getActiveLocations).mockResolvedValue([
      { id: 'loc-1', name: 'University Library', campusZone: 'Library', active: true },
      { id: 'loc-2', name: 'Main Lecture Hall', campusZone: 'Academic', active: true },
    ]);
    vi.mocked(foundItemService.browsePublicFoundItems).mockResolvedValue(pageResponse);
  });

  it('renders verified Found Items distinguishing AVAILABLE, CLAIM_PENDING, and RETURNED statuses', async () => {
    render(
      <MemoryRouter>
        <PublicFoundItemsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Black Wallet')).toBeInTheDocument();
      expect(screen.getByText('Scientific Calculator')).toBeInTheDocument();
      expect(screen.getByText('Water Bottle')).toBeInTheDocument();
    });

    expect(screen.getAllByText('University Library').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Available to Claim').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Claim Pending Review').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Returned to Owner').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Your Found Report')).toBeInTheDocument();

    // Only AVAILABLE item not reported by current user shows "I Think This Is My Item"
    const claimButtons = screen.getAllByRole('button', { name: /I Think This Is My Item/i });
    expect(claimButtons).toHaveLength(1);
  });

  it('filters Found Items by availability status and opens detail modal then Claim modal', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <PublicFoundItemsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Black Wallet')).toBeInTheDocument();
    });

    const statusSelect = screen.getByLabelText(/Filter by availability status/i);
    await user.selectOptions(statusSelect, 'AVAILABLE');

    await waitFor(() => {
      expect(foundItemService.browsePublicFoundItems).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: 'AVAILABLE' })
      );
    });

    // Open detail modal on Black Wallet
    const viewButtons = screen.getAllByRole('button', { name: /View Details/i });
    await user.click(viewButtons[0]);

    expect(await screen.findByText(/Security Custody & Privacy Notice/i)).toBeInTheDocument();
    expect(screen.getByText(/Ownership Verification Required/i)).toBeInTheDocument();

    // Click "I Think This Is My Item" inside detail modal -> opens SubmitClaimModal
    const modalClaimBtn = screen.getAllByRole('button', { name: /I Think This Is My Item/i }).pop()!;
    await user.click(modalClaimBtn);

    expect(await screen.findByText(/Claim Found Item/i)).toBeInTheDocument();
  });
});
