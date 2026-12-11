import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { PublicLayout, AuthenticatedLayout } from '@/layouts';
import { AuthProvider } from '@/features/auth';
import type { User } from '@/types/auth';

describe('Application Layouts', () => {
  describe('PublicLayout', () => {
    it('renders branding, navigation links, and university footer', () => {
      render(
        <AuthProvider>
          <MemoryRouter>
            <PublicLayout />
          </MemoryRouter>
        </AuthProvider>
      );

      expect(screen.getByText('CampusFind')).toBeInTheDocument();
      expect(screen.getByText('University Lost & Found')).toBeInTheDocument();
      expect(screen.getByText('Browse Lost Items')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Log in/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Register/i })).toBeInTheDocument();
      expect(screen.getByText(/University of Moratuwa Central Security Office/i)).toBeInTheDocument();
    });

    it('renders Go to Dashboard button when user is authenticated in PublicLayout', () => {
      const studentUser: User = {
        id: 's-1',
        email: 'student@uom.lk',
        fullName: 'Jane Doe',
        role: 'STUDENT',
      };

      render(
        <AuthProvider initialUser={studentUser} initialToken="test-token">
          <MemoryRouter>
            <PublicLayout />
          </MemoryRouter>
        </AuthProvider>
      );

      expect(screen.getByRole('button', { name: /Go to Dashboard/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Log in/i })).not.toBeInTheDocument();
    });

    it('toggles mobile menu when clicking menu button', async () => {
      const user = userEvent.setup();
      render(
        <AuthProvider>
          <MemoryRouter>
            <PublicLayout />
          </MemoryRouter>
        </AuthProvider>
      );

      const toggleButton = screen.getByLabelText('Toggle navigation menu');
      expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

      await user.click(toggleButton);
      expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('AuthenticatedLayout', () => {
    it('renders user details and student navigation links for Student user', () => {
      const studentUser: User = {
        id: 's-1',
        email: 'student@uom.lk',
        fullName: 'Jane Doe',
        role: 'STUDENT',
      };

      render(
        <AuthProvider initialUser={studentUser} initialToken="test-token">
          <MemoryRouter>
            <AuthenticatedLayout />
          </MemoryRouter>
        </AuthProvider>
      );

      expect(screen.getByText('Jane Doe')).toBeInTheDocument();
      expect(screen.getByText('student@uom.lk')).toBeInTheDocument();
      expect(screen.getByText('Student')).toBeInTheDocument();

      // Student Navigation links (consolidated Found Items & Lost Items)
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Found Items')).toBeInTheDocument();
      expect(screen.getByText('Lost Items')).toBeInTheDocument();
      expect(screen.getByText('Browse Lost Items')).toBeInTheDocument();
      expect(screen.getByText('Potential Matches')).toBeInTheDocument();
      expect(screen.getByText('My Claims')).toBeInTheDocument();
      expect(screen.getByText('Notifications')).toBeInTheDocument();
      expect(screen.getByText('Profile')).toBeInTheDocument();
      expect(screen.queryByText('Report Found Item')).not.toBeInTheDocument();
      expect(screen.queryByText('My Found Reports')).not.toBeInTheDocument();
      expect(screen.queryByText('Report Lost Item')).not.toBeInTheDocument();
      expect(screen.queryByText('My Lost Items')).not.toBeInTheDocument();
      expect(screen.queryByText('Browse Found Items')).not.toBeInTheDocument();

      // Officer/Admin groups shouldn't be rendered for a Student
      expect(screen.queryByText('Security Office')).not.toBeInTheDocument();
      expect(screen.queryByText('System Admin')).not.toBeInTheDocument();
    });

    it('renders officer navigation links for Security Officer user', () => {
      const officerUser: User = {
        id: 'o-1',
        email: 'officer@uom.lk',
        fullName: 'Officer Smith',
        role: 'SECURITY_OFFICER',
      };

      render(
        <AuthProvider initialUser={officerUser} initialToken="test-token">
          <MemoryRouter>
            <AuthenticatedLayout />
          </MemoryRouter>
        </AuthProvider>
      );

      expect(screen.getByText('Officer Smith')).toBeInTheDocument();
      expect(screen.getByText('Security Officer')).toBeInTheDocument();
      expect(screen.getByText('Security Office')).toBeInTheDocument();
      expect(screen.queryByText('Student Portal')).not.toBeInTheDocument();
      expect(screen.queryByText('Browse Lost Items')).not.toBeInTheDocument();
      expect(screen.queryByText('System Admin')).not.toBeInTheDocument();
      expect(screen.getByText('Officer Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Pending Handovers')).toBeInTheDocument();
      expect(screen.getByText('Found Items')).toBeInTheDocument();
      expect(screen.getByText('Lost Reports')).toBeInTheDocument();
      expect(screen.getByText('Claims Review')).toBeInTheDocument();
      expect(screen.getByText('Pending Collections')).toBeInTheDocument();
      expect(screen.getByText('Returned Items')).toBeInTheDocument();
      expect(screen.getByText('Notifications')).toBeInTheDocument();
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });

    it('renders admin navigation links for Super Admin user', () => {
      const adminUser: User = {
        id: 'a-1',
        email: 'admin@uom.lk',
        fullName: 'Super Administrator',
        role: 'SUPER_ADMIN',
      };

      render(
        <AuthProvider initialUser={adminUser} initialToken="test-token">
          <MemoryRouter>
            <AuthenticatedLayout />
          </MemoryRouter>
        </AuthProvider>
      );

      expect(screen.getByText('Super Administrator')).toBeInTheDocument();
      expect(screen.getByText('System Admin')).toBeInTheDocument();
      expect(screen.getByText('Super Admin')).toBeInTheDocument();
      expect(screen.queryByText('Student Portal')).not.toBeInTheDocument();
      expect(screen.queryByText('Browse Lost Items')).not.toBeInTheDocument();
      expect(screen.queryByText('Security Office')).not.toBeInTheDocument();
      expect(screen.getByText('User Governance')).toBeInTheDocument();
      expect(screen.getByText('Reputation Rules')).toBeInTheDocument();
      expect(screen.getByText('System Audit Logs')).toBeInTheDocument();
      expect(screen.getByText('System Configuration')).toBeInTheDocument();
      expect(screen.getByText('Notifications')).toBeInTheDocument();
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
  });
});
