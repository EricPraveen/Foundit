import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, LogOut, Search, Sun, Moon } from 'lucide-react';
import { useAuth } from '@/features/auth';
import { useTheme } from '@/features/theme';
import { NotificationDropdown } from '@/features/notifications';
import { ROUTES } from '@/routes/paths';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.PUBLIC.LOGIN, { replace: true });
  };

  const getRoleBadgeVariant = (role?: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'danger';
      case 'SECURITY_OFFICER':
        return 'warning';
      default:
        return 'brand';
    }
  };

  const formatRoleLabel = (role?: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'Super Admin';
      case 'SECURITY_OFFICER':
        return 'Security Officer';
      default:
        return 'Student';
    }
  };

  const getUserInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const homeDashboardPath =
    user?.role === 'SUPER_ADMIN'
      ? ROUTES.ADMIN.DASHBOARD
      : user?.role === 'SECURITY_OFFICER'
        ? ROUTES.OFFICER.DASHBOARD
        : ROUTES.APP.DASHBOARD;

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 w-full items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 px-4 backdrop-blur-md sm:px-8 transition-colors">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="rounded-xl p-2 text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-orange)] transition-colors"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link to={homeDashboardPath} className="flex items-center gap-2.5 group lg:hidden">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-dark)] text-[#FFFCF7]">
            <Search className="h-4 w-4" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[var(--accent-orange)]" />
          </div>
          <span className="text-base font-bold tracking-tight text-[var(--text-primary)]">
            CampusFind
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-orange)]" />
          <span className="uppercase tracking-[0.14em] font-medium">Central Security Custody Portal</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {user?.role && (
          <Badge variant={getRoleBadgeVariant(user.role)} size="sm" className="hidden sm:inline-flex font-semibold">
            {formatRoleLabel(user.role)}
          </Badge>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          className="rounded-full p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-orange)]"
        >
          {isDark ? <Sun className="h-4.5 w-4.5 text-[var(--accent-orange)]" /> : <Moon className="h-4.5 w-4.5" />}
        </button>

        <NotificationDropdown />

        <div className="flex items-center gap-2.5 border-l border-[var(--border-subtle)] pl-3">
          <Link
            to={ROUTES.APP.PROFILE}
            className="flex items-center gap-2.5 rounded-full pr-1 py-0.5 hover:bg-[var(--bg-secondary)]/70 transition-colors"
            aria-label="Open user profile"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-dark)] text-[#FFFCF7] font-semibold text-xs">
              {getUserInitials(user?.fullName)}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-semibold text-[var(--text-primary)] leading-tight">
                {user?.fullName || 'Campus User'}
              </span>
              <span className="text-[11px] text-[var(--text-secondary)] leading-tight truncate max-w-[140px]">
                {user?.email}
              </span>
            </div>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-[var(--text-secondary)] hover:text-rose-600 dark:hover:text-rose-400 px-2.5"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only sm:text-xs">Log out</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
