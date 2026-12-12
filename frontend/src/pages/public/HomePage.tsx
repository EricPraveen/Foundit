import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Search,
  PackageCheck,
  ShieldCheck,
  MapPin,
  Lock,
  Building2,
} from 'lucide-react';
import { ROUTES } from '@/routes/paths';
import { useAuth } from '@/features/auth';
import { Button } from '@/components/ui/Button';

export const HomePage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  const getDashboardRoute = () => {
    if (!isAuthenticated || !user) return ROUTES.PUBLIC.LOGIN;
    switch (user.role) {
      case 'SECURITY_OFFICER':
        return ROUTES.OFFICER.DASHBOARD;
      case 'SUPER_ADMIN':
        return ROUTES.ADMIN.DASHBOARD;
      case 'STUDENT':
      default:
        return ROUTES.APP.DASHBOARD;
    }
  };

  return (
    <div className="relative overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Subtle Ambient Chartreuse Glow matching reference visual language */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[760px] obsidian-ambient opacity-80 dark:opacity-100"
      />

      {/* Hero Section */}
      <section className="relative mx-auto max-w-editorial px-4 sm:px-8 lg:px-12 pt-10 pb-12 sm:pt-16 sm:pb-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-orange)]" />
              University of Moratuwa &bull; Central Lost &amp; Found
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.03em] leading-[1.08] text-[var(--text-primary)]">
              Lost something on campus? Recover it with{' '}
              <span className="text-[var(--accent-text)]">verified security</span>.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              Report missing belongings or turned-in items across campus with anonymized listings, privacy-first matching, and physical verification through the Central Security Office.
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              {isAuthenticated ? (
                <Link to={getDashboardRoute()}>
                  <Button variant="primary" size="lg">
                    Open Portal
                  </Button>
                </Link>
              ) : (
                <Link to={ROUTES.PUBLIC.REGISTER}>
                  <Button variant="primary" size="lg">
                    Get Started
                  </Button>
                </Link>
              )}

              <Link
                to={isAuthenticated ? ROUTES.APP.BROWSE_LOST_ITEMS : ROUTES.PUBLIC.LOGIN}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)] transition-colors"
              >
                Browse Listings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Hero Editorial Photograph */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl lg:max-w-none">
              <div className="relative overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-dark-surface)] shadow-bento">
                <img
                  src="/images/campusfind-hero.jpg"
                  alt="University student handing a found leather wallet and wireless headphones to a campus security officer at the Central Security Office"
                  width={1280}
                  height={720}
                  loading="eager"
                  className="aspect-[16/10] w-full object-cover object-center transition-transform duration-500 hover:scale-[1.02]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B09]/85 via-[#090B09]/15 to-transparent"
                />

                {/* Top Status Pill */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-lg bg-[#090B09]/80 backdrop-blur-md border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#F5F7F2]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#D4E759]" />
                    Central Security Custody Desk
                  </span>
                  <span className="rounded-lg bg-[#D4E759] px-2.5 py-1 text-[11px] font-bold text-[#0A0D09] shadow-sm">
                    @uom.lk Verified
                  </span>
                </div>

                {/* Bottom Caption Bar */}
                <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#F5F7F2]">
                      Trusted Campus Handover &amp; Collection
                    </div>
                    <p className="text-xs text-[#D5DDD0] leading-relaxed mt-0.5">
                      Report lost or found items online and verify ownership safely at the Security Office.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Frosted Stats Bar matching reference horizontal bar */}
        <div className="mt-12 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 dark:obsidian-glass-card p-6 sm:p-8 shadow-bento">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 items-center">
            <div className="space-y-1">
              <div className="text-xs font-medium text-[var(--text-secondary)]">Campus Access</div>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                @uom.lk
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-medium text-[var(--text-secondary)]">Workflow Modes</div>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                2 Modes
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-medium text-[var(--text-secondary)]">Private Evidence</div>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                100% Hidden
              </div>
            </div>
            <div className="flex items-center justify-between lg:justify-end gap-4 border-t border-[var(--border-subtle)] pt-4 sm:border-t-0 sm:pt-0">
              <div className="text-right hidden sm:block">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">Custody Status</div>
                <div className="text-sm font-bold text-[var(--accent-text)]">Security Verified</div>
              </div>
              <div className="flex -space-x-2">
                {['CS', 'ME', 'EN', 'AR'].map((dept) => (
                  <span
                    key={dept}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--bg-elevated)] bg-[#151814] text-[11px] font-bold text-[#D4E759]"
                  >
                    {dept}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2x2 Grid + Narrative Section ("Popular / Core Capabilities") */}
      <section className="relative mx-auto max-w-editorial px-4 sm:px-8 lg:px-12 py-14 sm:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* 2x2 Rounded Bento Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-3 shadow-bento">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-orange)] text-[#0A0D09]">
                <Search className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Browse Lost Reports</h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Filter campus-wide missing item listings by category, approximate date, and faculty area.
              </p>
            </div>

            <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-3 shadow-bento">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4E759]/20 text-[var(--accent-text)] border border-[#D4E759]/35">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Protected Proof</h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Serial numbers, student index details, and ownership evidence remain private from public pages.
              </p>
            </div>

            <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-3 shadow-bento">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4E759]/20 text-[var(--accent-text)] border border-[#D4E759]/35">
                <MapPin className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Campus Locations</h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Pinpoint Library, Civil Complex, Canteen, or Lecture Halls to narrow down matching items fast.
              </p>
            </div>

            <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-3 shadow-bento">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-orange)] text-[#0A0D09]">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Physical Handover</h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Every collection concludes with Student ID inspection at the Central Security Office.
              </p>
            </div>
          </div>

          {/* Right Narrative Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">
              Campus Workflow
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-[var(--text-primary)]">
              Fast, Accountable Item Recovery
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Whether a Security Officer verifies physical custody online or students submit directly for offline desk pickup, CampusFind tracks every handover, match, and collection cleanly.
            </p>
            <div className="pt-2">
              <Link
                to={isAuthenticated ? ROUTES.APP.BROWSE_FOUND_ITEMS : ROUTES.PUBLIC.REGISTER}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)] transition-colors"
              >
                Explore Process
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pale Frost Dual-Card Showcase Section matching reference lower split */}
      <section className="relative mx-auto max-w-editorial px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">
              Operating Modes
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Two Flexible Workflows
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Configured centrally by University Super Admins to fit current campus Security Office staffing.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Frosted Light Contrast Card 1 */}
            <div className="rounded-[22px] bg-[#E6EAE4] text-[#0B0E0A] p-6 sm:p-7 shadow-bento flex flex-col justify-between space-y-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#090B09] text-[#D4E759]">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <span className="rounded-lg bg-[#090B09]/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-[#0B0E0A]">
                  Mode 1
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight">Security-Managed Custody</h3>
                <p className="text-xs leading-relaxed text-[#3D453B]">
                  Officers inspect physical handovers, approve private ownership evidence claims, and sign off verified student pickup.
                </p>
              </div>
            </div>

            {/* Frosted Light Contrast Card 2 */}
            <div className="rounded-[22px] bg-[#E6EAE4] text-[#0B0E0A] p-6 sm:p-7 shadow-bento flex flex-col justify-between space-y-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4E759] text-[#090B09]">
                  <PackageCheck className="h-5 w-5" />
                </span>
                <span className="rounded-lg bg-[#090B09]/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-[#0B0E0A]">
                  Mode 2
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight">Student-Reported Collection</h3>
                <p className="text-xs leading-relaxed text-[#3D453B]">
                  Finders list items directly for public discovery while Security conducts physical ownership verification offline at the desk.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="relative mx-auto max-w-editorial px-4 sm:px-8 lg:px-12 py-14 sm:py-20">
        <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] dark:obsidian-glass-card p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              Ready to Search or Submit a Report?
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Sign in with your University of Moratuwa `@uom.lk` email to browse verified listings and track notifications.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link to={isAuthenticated ? getDashboardRoute() : ROUTES.PUBLIC.REGISTER}>
              <Button variant="primary" size="lg">
                {isAuthenticated ? 'Go to Dashboard' : 'Create @uom.lk Account'}
              </Button>
            </Link>
            {!isAuthenticated && (
              <Link to={ROUTES.PUBLIC.LOGIN}>
                <Button variant="outline" size="lg">
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
