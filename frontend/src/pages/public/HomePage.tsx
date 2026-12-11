import React from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Shield,
  FileQuestion,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ROUTES } from '@/routes/paths';
import { useAuth } from '@/features/auth';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageContainer } from '@/components/ui/PageContainer';

export const HomePage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  const portalTarget = isAuthenticated
    ? user?.role === 'SUPER_ADMIN'
      ? ROUTES.ADMIN.DASHBOARD
      : user?.role === 'SECURITY_OFFICER'
        ? ROUTES.OFFICER.DASHBOARD
        : ROUTES.APP.DASHBOARD
    : ROUTES.PUBLIC.LOGIN;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors">
      {/* Editorial Split Hero */}
      <section className="border-b border-[var(--border-subtle)] py-10 sm:py-20 lg:py-24">
        <PageContainer className="py-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-xs font-medium text-[var(--text-primary)]">
                <span className="h-2 w-2 rounded-full bg-[var(--accent-orange)] shrink-0" />
                <span>Official University of Moratuwa Platform</span>
              </div>

              <h1 className="text-[2rem] leading-[1.1] sm:text-5xl lg:text-[64px] font-bold tracking-tight text-[var(--text-primary)] sm:leading-[1.06]">
                Lost something on campus? Recover it with{' '}
                <span className="text-[var(--accent-orange)]">CampusFind</span>.
              </h1>

              <p className="max-w-xl text-sm sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                A calm, security-verified portal connecting lost belongings with their rightful owners through central physical custody and private rule-based matching.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <Link to={portalTarget}>
                  <Button
                    size="lg"
                    variant="primary"
                    leftIcon={<Search className="h-[18px] w-[18px]" />}
                    className="w-full sm:w-auto"
                  >
                    {isAuthenticated ? 'Open My Portal' : 'Browse Lost Items'}
                  </Button>
                </Link>
                {!isAuthenticated && (
                  <Link to={ROUTES.PUBLIC.REGISTER}>
                    <Button
                      variant="outline"
                      size="lg"
                      rightIcon={<ArrowRight className="h-[18px] w-[18px]" />}
                      className="w-full sm:w-auto bg-[var(--bg-elevated)]"
                    >
                      Register (@uom.lk)
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            {/* Asymmetrical Dark Charcoal Showcase Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl sm:rounded-[28px] bg-[var(--bg-dark)] text-[#F7F2EA] p-5 sm:p-8 lg:p-9 border border-[#2D3944] shadow-bento space-y-5 sm:space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#B4ADA4] font-semibold">
                    Central Security Protocol
                  </span>
                  <Badge variant="brand" size="sm">Verified Custody</Badge>
                </div>

                <div className="space-y-5">
                  <div className="flex items-start gap-4">
                    <span className="text-2xl font-bold text-[var(--accent-orange)] tabular-nums leading-none">
                      01
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-[#FFFCF7]">
                        Private &amp; Anonymized Reporting
                      </h2>
                      <p className="mt-1 text-xs text-[#B4ADA4] leading-relaxed">
                        Students file private lost reports or log found belongings while reporter identities remain shielded.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 border-t border-white/10 pt-5">
                    <span className="text-2xl font-bold text-[var(--accent-orange)] tabular-nums leading-none">
                      02
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-[#FFFCF7]">
                        Rule-Based Match Discovery
                      </h2>
                      <p className="mt-1 text-xs text-[#B4ADA4] leading-relaxed">
                        Once Security Officers physically receive an item, owners receive private potential match alerts.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 border-t border-white/10 pt-5">
                    <span className="text-2xl font-bold text-[var(--accent-orange)] tabular-nums leading-none">
                      03
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-[#FFFCF7]">
                        In-Person Officer Verification
                      </h2>
                      <p className="mt-1 text-xs text-[#B4ADA4] leading-relaxed">
                        Claims require University ID &amp; ownership proof before physical collection at the Central Security Desk.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </PageContainer>
      </section>

      {/* Oversized Numbered Workflow Section */}
      <section className="py-16 sm:py-20">
        <PageContainer className="py-0">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 pb-6 border-b border-[var(--border-subtle)]">
            <div>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--accent-orange)] font-semibold">
                Institutional Workflow
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
                How CampusFind Works
              </h2>
            </div>
            <p className="text-sm text-[var(--text-secondary)] max-w-md">
              Designed around privacy, physical custody accountability, and fast recovery across campus buildings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            <div className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-4xl font-bold text-[var(--accent-orange)] tabular-nums">01</span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--bg-secondary)] text-[var(--text-primary)]">
                    <FileQuestion className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">Report Lost or Found</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Submit a private lost item report or log a found item you discovered. Sensitive ownership markers stay strictly private.
                </p>
              </div>
            </div>

            <div className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-4xl font-bold text-[var(--accent-orange)] tabular-nums">02</span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--bg-secondary)] text-[var(--text-primary)]">
                    <Shield className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">Handover &amp; Matching</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Bring found items to the Central Security Office. Officer confirmation unlocks rule-based matching with active lost reports.
                </p>
              </div>
            </div>

            <div className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-4xl font-bold text-[var(--accent-orange)] tabular-nums">03</span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--bg-secondary)] text-[var(--text-primary)]">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">Claim &amp; Collect</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Owners submit proof of ownership against potential matches. Approved claims are collected in person with Security Officer sign-off.
                </p>
              </div>
            </div>
          </div>

          {/* Dark Editorial Privacy Callout */}
          <div className="mt-10 rounded-[26px] bg-[var(--bg-dark)] text-[#F7F2EA] p-7 sm:p-10 border border-[#2D3944] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--bg-dark-surface)] text-[var(--accent-orange)] border border-white/10">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent-orange)]" />
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#B4ADA4] font-semibold">
                    Student Privacy First
                  </span>
                </div>
                <h4 className="text-lg font-semibold text-[#FFFCF7]">
                  Confidentiality &amp; Data Protection
                </h4>
                <p className="text-sm text-[#B4ADA4] mt-1 leading-relaxed max-w-2xl">
                  Student Index Numbers, Student ID card images, and private ownership evidence are restricted exclusively to authorized Security Officers during claim review and physical collection.
                </p>
              </div>
            </div>
            <Link to={portalTarget} className="shrink-0">
              <Button variant="primary" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Explore Portal
              </Button>
            </Link>
          </div>
        </PageContainer>
      </section>
    </div>
  );
};

export default HomePage;
