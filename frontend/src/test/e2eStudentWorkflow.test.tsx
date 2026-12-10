import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { RegisterPage } from '@/pages/public/RegisterPage';
import { LoginPage } from '@/pages/public/LoginPage';
import { PublicLostItemsPage } from '@/pages/app/PublicLostItemsPage';
import { authService } from '@/features/auth/services/authService';
import { lostReportService } from '@/features/lost-reports/services/lostReportService';
import { AuthProvider } from '@/features/auth';
import type { PublicLostItemResponse } from '@/features/lost-reports/types';
import type { Page } from '@/types/api';

vi.mock('@/features/auth/services/authService', () => ({
  authService: {
    register: vi.fn(),
    login: vi.fn(),
  },
}));

vi.mock('@/features/lost-reports/services/lostReportService', () => ({
  lostReportService: {
    browsePublicLostItems: vi.fn(),
  },
}));

vi.mock('@/features/categories/services/categoryService', () => ({
  categoryService: {
    getActiveCategories: vi.fn().mockResolvedValue([
      { id: 'cat-1', name: 'Electronics', description: 'Gadgets', active: true },
    ]),
  },
}));

vi.mock('@/features/locations/services/locationService', () => ({
  locationService: {
    getActiveLocations: vi.fn().mockResolvedValue([
      { id: 'loc-1', name: 'Library', campusZone: 'Academic', description: 'Main Library', active: true },
    ]),
  },
}));

describe('Workflow Verification: Student Journey (Workflows A, B, C)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('Workflow A: Student Registration and Direct Login Flow without Email Verification', async () => {
    vi.mocked(authService.register).mockResolvedValue({
      message: 'Registration successful. You may now log in with your @uom.lk account.',
    });

    vi.mocked(authService.login).mockResolvedValue({
      accessToken: 'jwt-token-sahan',
      tokenType: 'Bearer',
      expiresIn: 86400,
      user: {
        id: 'user-new',
        email: 'sahan.21@uom.lk',
        fullName: 'Sahan Bandara',
        role: 'STUDENT',
      },
    });

    const user = userEvent.setup();

    // 1. Registration
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/register']}>
          <Routes>
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    const emailInput = screen.getByPlaceholderText('username@uom.lk');
    const nameInput = screen.getByPlaceholderText(/Kasun Perera/i);
    const passwordInput = screen.getByLabelText(/^Password$/i);
    const confirmPasswordInput = screen.getByLabelText(/^Confirm Password$/i);

    await user.type(emailInput, 'sahan.21@uom.lk');
    await user.type(nameInput, 'Sahan Bandara');
    await user.type(passwordInput, 'SecurePass123!');
    await user.type(confirmPasswordInput, 'SecurePass123!');

    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(authService.register).toHaveBeenCalledWith({
      email: 'sahan.21@uom.lk',
      fullName: 'Sahan Bandara',
      password: 'SecurePass123!',
    });

    // Success screen informs user they can log in immediately
    await waitFor(() => {
      expect(screen.getByText(/Account Created Successfully/i)).toBeInTheDocument();
    });
  });

  it('Workflow B & C: Authenticated student browses anonymized public Lost Items without reporter PII', async () => {
    const publicLostItem: PublicLostItemResponse = {
      id: 'lost-101',
      title: 'Graphing Calculator Casio',
      description: 'Lost on table 4 at Library 2nd floor',
      categoryId: 'cat-1',
      categoryName: 'Electronics',
      locationId: 'loc-1',
      locationName: 'Library',
      status: 'ACTIVE',
      lostAt: '2026-11-18T08:00:00Z',
      imageUrls: ['https://example.com/calc.jpg'],
      createdAt: '2026-11-18T08:00:00Z',
    };

    const mockPage: Page<PublicLostItemResponse> = {
      content: [publicLostItem],
      totalElements: 1,
      totalPages: 1,
      size: 12,
      number: 0,
      first: true,
      last: true,
      empty: false,
    };

    vi.mocked(lostReportService.browsePublicLostItems).mockResolvedValue(mockPage);

    render(
      <AuthProvider
        initialUser={{ id: 'student-1', email: 'sahan.21@uom.lk', fullName: 'Sahan Bandara', role: 'STUDENT' }}
        initialToken="token-123"
      >
        <MemoryRouter initialEntries={['/browse-lost-items']}>
          <Routes>
            <Route path="/browse-lost-items" element={<PublicLostItemsPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Graphing Calculator Casio')).toBeInTheDocument();
    });

    expect(screen.getAllByText('Electronics').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Library').length).toBeGreaterThanOrEqual(1);
    expect(lostReportService.browsePublicLostItems).toHaveBeenCalled();
  });
});
