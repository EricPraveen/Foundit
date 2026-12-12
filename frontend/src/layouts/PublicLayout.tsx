import React, { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Search, LogIn, UserPlus, Menu, X, ShieldCheck, LayoutDashboard, Sun, Moon } from 'lucide-react';
import { ROUTES } from '@/routes/paths';
import { useAuth } from '@/features/auth';
import { useTheme } from '@/features/theme';
import { InstallAppButton } from '@/features/pwa';
import { Button } from '@/components/ui/Button';

export const PublicLayout: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getDashboardPath = () => {
    if (user?.role === 'SUPER_ADMIN') return ROUTES.ADMIN.DASHBOARD;
    if (user?.role === 'SECURITY_OFFICER') return ROUTES.OFFICER.DASHBOARD;
    return ROUTES.APP.DASHBOARD;
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors">
      {/* Skip to main content link for keyboard accessibility */}
      <a
        href="#public-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[var(--bg-dark)] focus:px-4 focus:py-2 focus:text-[#FFFCF7] focus:shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--accent-orange)]"
      >
        Skip to main content
      </a>

      {/* Editorial Top Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 backdrop-blur-md transition-colors">
        <div className="mx-auto flex min-h-[4.5rem] py-3 max-w-editorial items-center justify-between gap-2 px-3 sm:px-8 lg:px-12">
          <Link to={ROUTES.PUBLIC.HOME} className="flex items-center gap-2.5 sm:gap-3 min-w-0 group">
            <div className="relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--bg-dark)] text-[#FFFCF7] transition-transform group-hover:scale-105">
              <Search className="h-[18px] w-[18px]" />
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[var(--accent-orange)] ring-2 ring-[var(--bg-primary)]" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-base sm:text-lg font-bold tracking-tight text-[var(--text-primary)] leading-tight truncate">
                CampusFind
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[var(--text-secondary)] font-medium truncate">
                University Lost &amp; Found
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-5">
            <Link
              to={isAuthenticated ? ROUTES.APP.BROWSE_LOST_ITEMS : ROUTES.PUBLIC.LOGIN}
              className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Browse Lost Items
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="rounded-full p-2.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              {isDark ? <Sun className="h-4 w-4 text-[var(--accent-orange)]" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="h-5 w-px bg-[var(--border-subtle)]" />
            <InstallAppButton variant="ghost" size="sm" />
            {isAuthenticated ? (
              <Link to={getDashboardPath()}>
                <Button variant="primary" size="sm" leftIcon={<LayoutDashboard className="h-4 w-4" />}>
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to={ROUTES.PUBLIC.LOGIN}>
                  <Button variant="outline" size="sm" leftIcon={<LogIn className="h-4 w-4" />}>
                    Log in
                  </Button>
                </Link>
                <Link to={ROUTES.PUBLIC.REGISTER}>
                  <Button variant="primary" size="sm" leftIcon={<UserPlus className="h-4 w-4" />}>
                    Register (@uom.lk)
                  </Button>
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="rounded-full p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]"
            >
              {isDark ? <Sun className="h-4 w-4 text-[var(--accent-orange)]" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-xl p-2 text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-orange)]"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-4 space-y-3">
            <Link
              to={isAuthenticated ? ROUTES.APP.BROWSE_LOST_ITEMS : ROUTES.PUBLIC.LOGIN}
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
            >
              Browse Lost Items
            </Link>
            <div className="pt-2 flex flex-col gap-2.5">
              <InstallAppButton variant="secondary" size="md" className="w-full justify-center" />
              {isAuthenticated ? (
                <Link to={getDashboardPath()} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" size="md" className="w-full justify-center" leftIcon={<LayoutDashboard className="h-4 w-4" />}>
                    Go to Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to={ROUTES.PUBLIC.LOGIN} onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" size="md" className="w-full justify-center">
                      Log in
                    </Button>
                  </Link>
                  <Link to={ROUTES.PUBLIC.REGISTER} onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="primary" size="md" className="w-full justify-center">
                      Register (@uom.lk)
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="public-main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>

      {/* Multi-Column Obsidian Footer matching reference */}
      <footer className="bg-[var(--bg-dark)] text-[#F5F7F2] py-14 transition-colors border-t border-white/10">
        <div className="mx-auto max-w-editorial px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-2.5 text-[#F5F7F2]">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-orange)] text-[#0A0D09]">
                  <ShieldCheck className="h-4 w-4 stroke-[2.25]" />
                </div>
                <span className="font-bold text-sm tracking-tight">University of Moratuwa Central Security Office</span>
              </div>
              <p className="text-xs leading-relaxed text-[#9CA396] max-w-xs">
                Central university Lost &amp; Found management platform with privacy-protected listings and Security Office custody verification.
              </p>
              <div className="text-[11px] text-[#6E766B]">
                &copy; {new Date().getFullYear()} University of Moratuwa
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 md:col-span-8 text-xs">
              <div className="space-y-3">
                <div className="font-semibold text-[#F5F7F2] tracking-tight">Explore</div>
                <ul className="space-y-2 text-[#9CA396]">
                  <li>
                    <Link to={isAuthenticated ? ROUTES.APP.BROWSE_LOST_ITEMS : ROUTES.PUBLIC.LOGIN} className="hover:text-[#D4E759] transition-colors">
                      Lost Item Directory
                    </Link>
                  </li>
                  <li>
                    <Link to={isAuthenticated ? ROUTES.APP.BROWSE_FOUND_ITEMS : ROUTES.PUBLIC.LOGIN} className="hover:text-[#D4E759] transition-colors">
                      Found Item Directory
                    </Link>
                  </li>
                  <li>
                    <Link to={isAuthenticated ? ROUTES.APP.REPORT_LOST : ROUTES.PUBLIC.REGISTER} className="hover:text-[#D4E759] transition-colors">
                      Report Lost Item
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="space-y-3">
                <div className="font-semibold text-[#F5F7F2] tracking-tight">Workflows</div>
                <ul className="space-y-2 text-[#9CA396]">
                  <li>Mode 1 Custody</li>
                  <li>Mode 2 Direct Notice</li>
                  <li>Manual Matching</li>
                </ul>
              </div>
              <div className="space-y-3">
                <div className="font-semibold text-[#F5F7F2] tracking-tight">Account</div>
                <ul className="space-y-2 text-[#9CA396]">
                  <li>
                    <Link to={ROUTES.PUBLIC.LOGIN} className="hover:text-[#D4E759] transition-colors">
                      Student Sign In
                    </Link>
                  </li>
                  <li>
                    <Link to={ROUTES.PUBLIC.REGISTER} className="hover:text-[#D4E759] transition-colors">
                      @uom.lk Registration
                    </Link>
                  </li>
                  <li>
                    <Link to={ROUTES.PUBLIC.FORGOT_PASSWORD} className="hover:text-[#D4E759] transition-colors">
                      Reset Password
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="space-y-3">
                <div className="font-semibold text-[#F5F7F2] tracking-tight">Custody Desk</div>
                <ul className="space-y-2 text-[#9CA396]">
                  <li>Central Security Office</li>
                  <li>ID Card Verification</li>
                  <li>Physical Collection</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
