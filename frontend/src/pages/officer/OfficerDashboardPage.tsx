import React from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  ShieldAlert,
  ClipboardCheck,
  PackageCheck,
  Layers,
  FileQuestion,
  Archive,
  RefreshCw,
  AlertTriangle,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { LoadingIndicator } from '@/components/ui/LoadingIndicator';
import { useOfficerDashboard } from '@/features/officer';
import { useWorkflowMode } from '@/features/workflow';
import { ROUTES } from '@/routes/paths';

export const OfficerDashboardPage: React.FC = () => {
  const { isMode2 } = useWorkflowMode();
  const { data, isLoading, error, refetch } = useOfficerDashboard();

  return (
    <PageContainer>
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-8 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="brand" size="sm" dot>Officer Portal</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            Security Officer Operational Console
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-[var(--accent-orange)]" />
            <span>
              {data?.officeName || 'Central Security Office'} &bull; Custody Safe, Review Desk & Collection
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            isLoading={isLoading}
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            Refresh Metrics
          </Button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <Alert variant="danger" title="Operational Data Error" className="mb-6">
          {error}
        </Alert>
      )}

      {/* Loading State */}
      {isLoading && !data && (
        <div className="py-16 flex justify-center">
          <LoadingIndicator size="lg" message="Loading security office operational metrics..." />
        </div>
      )}

      {/* Metrics Grid */}
      {data && (
        <div className="space-y-6">
          {/* Action-Required Dark Charcoal Highlight Banner */}
          {(data.pendingHandovers > 0 || data.pendingClaims > 0 || data.pendingCollection > 0) && (
            <div className="rounded-[22px] border border-[#2D3944] bg-[var(--bg-dark)] text-[#F7F2EA] p-5 sm:p-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--bg-dark-surface)] text-[var(--accent-orange)] border border-white/10">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#FFFCF7]">
                      Triage Queue Action Required
                    </h3>
                    <p className="text-xs text-[#B4ADA4] mt-0.5">
                      {data.pendingHandovers} handover(s) to verify &bull; {data.pendingClaims} claim(s) under review &bull; {data.pendingCollection} item(s) awaiting collection
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {data.pendingHandovers > 0 && (
                    <Link to={ROUTES.OFFICER.HANDOVERS}>
                      <Button size="sm" variant="secondary">
                        Review Handovers
                      </Button>
                    </Link>
                  )}
                  {data.pendingClaims > 0 && (
                    <Link to={ROUTES.OFFICER.CLAIMS}>
                      <Button size="sm" variant="primary">
                        Review Claims
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Operational Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Available Items */}
            <Card hoverable>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription className="text-[11px] uppercase tracking-wider font-semibold">Available in Custody</CardDescription>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-secondary)] text-[var(--accent-orange)]">
                    <Layers className="h-4 w-4" />
                  </div>
                </div>
                <CardTitle className="text-4xl font-bold tabular-nums">
                  {data.availableItems}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-[var(--text-secondary)]">
                  Verified items physically in custody and active for rule-based matching.
                </p>
              </CardContent>
            </Card>

            {/* Pending Handovers */}
            <Card hoverable>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription className="text-[11px] uppercase tracking-wider font-semibold">Pending Handovers</CardDescription>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-secondary)] text-[var(--accent-orange)]">
                    <ShieldAlert className="h-4 w-4" />
                  </div>
                </div>
                <CardTitle className="text-4xl font-bold text-[var(--accent-orange)] tabular-nums">
                  {data.pendingHandovers}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-[var(--text-secondary)]">
                  Student reports awaiting physical receipt confirmation at office.
                </p>
              </CardContent>
            </Card>

            {/* Pending Claims */}
            <Card hoverable>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription className="text-[11px] uppercase tracking-wider font-semibold">Pending Claims</CardDescription>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-secondary)] text-[var(--text-primary)]">
                    <ClipboardCheck className="h-4 w-4" />
                  </div>
                </div>
                <CardTitle className="text-4xl font-bold tabular-nums">
                  {data.pendingClaims}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-[var(--text-secondary)]">
                  Ownership claims awaiting Student ID and evidence evaluation.
                </p>
              </CardContent>
            </Card>

            {/* Pending Collections */}
            <Card hoverable>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription className="text-[11px] uppercase tracking-wider font-semibold">Pending Collections</CardDescription>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-secondary)] text-[var(--accent-orange)]">
                    <PackageCheck className="h-4 w-4" />
                  </div>
                </div>
                <CardTitle className="text-4xl font-bold tabular-nums">
                  {data.pendingCollection}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-[var(--text-secondary)]">
                  Approved claims awaiting physical claimant handover at office.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Secondary Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription className="text-[11px] uppercase tracking-wider font-semibold">Returned Items</CardDescription>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-secondary)] text-[var(--text-primary)]">
                    <Archive className="h-4 w-4" />
                  </div>
                </div>
                <CardTitle className="text-3xl font-bold tabular-nums">
                  {data.returnedItems}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-[var(--text-secondary)]">
                  Items physically reunited with verified claimants.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription className="text-[11px] uppercase tracking-wider font-semibold">Active Lost Reports</CardDescription>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-secondary)] text-[var(--text-primary)]">
                    <FileQuestion className="h-4 w-4" />
                  </div>
                </div>
                <CardTitle className="text-3xl font-bold tabular-nums">
                  {data.activeLostReports}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-[var(--text-secondary)]">
                  Private lost reports registered within designated office scope.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription className="text-[11px] uppercase tracking-wider font-semibold">Unclaimed Custody Items</CardDescription>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-secondary)] text-[var(--text-primary)]">
                    <Shield className="h-4 w-4" />
                  </div>
                </div>
                <CardTitle className="text-3xl font-bold tabular-nums">
                  {data.unclaimedItems}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-[var(--text-secondary)]">
                  Past threshold without confirmed claims; stored per university policy.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Mode 2 Offline Operations Notice */}
          {isMode2 && (
            <div className="rounded-2xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/80 dark:bg-amber-950/30 p-4 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-sm text-amber-950 dark:text-amber-100">
                  Student-Reported Collection Mode (Mode 2) Is Active
                </p>
                <p className="leading-relaxed">
                  New Mode 2 reports bypass online officer verification and are handled physically at the
                  University Security Office without website approvals. Legacy Security-Managed (Mode 1)
                  items remain accessible below until resolved.
                </p>
              </div>
            </div>
          )}

          {/* Quick Action Navigation Panels */}
          <div className="pt-4">
            <h2 className="text-lg font-bold text-[var(--text-primary)] mb-3 tracking-tight">
              Officer Operations Modules
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Link to={ROUTES.OFFICER.HANDOVERS} className="block group">
                <Card hoverable className="h-full group-hover:border-campus-400 transition-colors">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-800 dark:text-amber-300">
                        <ShieldAlert className="h-5 w-5" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-campus-900 transition-colors" />
                    </div>
                    <CardTitle className="text-base mt-2">Physical Handover Verification</CardTitle>
                    <CardDescription>
                      Review items reported by finders and confirm physical receipt into custody.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link to={ROUTES.OFFICER.CLAIMS} className="block group">
                <Card hoverable className="h-full group-hover:border-campus-400 transition-colors">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-100 text-sky-800">
                        <ClipboardCheck className="h-5 w-5" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-campus-900 transition-colors" />
                    </div>
                    <CardTitle className="text-base mt-2">Ownership Claims Review</CardTitle>
                    <CardDescription>
                      Inspect student ID cards and ownership proof; approve or reject claims.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link to={ROUTES.OFFICER.COLLECTIONS} className="block group">
                <Card hoverable className="h-full group-hover:border-campus-400 transition-colors">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 text-purple-800">
                        <PackageCheck className="h-5 w-5" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-campus-900 transition-colors" />
                    </div>
                    <CardTitle className="text-base mt-2">Pending Physical Collections</CardTitle>
                    <CardDescription>
                      Verify claimant identity in person and record item collection from safe.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link to={ROUTES.OFFICER.LOST_REPORTS} className="block group">
                <Card hoverable className="h-full group-hover:border-campus-400 transition-colors">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-100 text-rose-800">
                        <FileQuestion className="h-5 w-5" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-campus-900 transition-colors" />
                    </div>
                    <CardTitle className="text-base mt-2">Private Lost Reports</CardTitle>
                    <CardDescription>
                      Search student lost item reports; assist inquiries, resolve, or cancel.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link to={ROUTES.OFFICER.FOUND_ITEMS} className="block group">
                <Card hoverable className="h-full group-hover:border-campus-400 transition-colors">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                        <Layers className="h-5 w-4" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-campus-900 transition-colors" />
                    </div>
                    <CardTitle className="text-base mt-2">Custody Inventory</CardTitle>
                    <CardDescription>
                      Filter and manage all found items by availability and handover status.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link to={ROUTES.OFFICER.RETURNED_ITEMS} className="block group">
                <Card hoverable className="h-full group-hover:border-campus-400 transition-colors">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--bg-secondary)] text-[var(--text-primary)]">
                        <Archive className="h-5 w-5" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-campus-900 transition-colors" />
                    </div>
                    <CardTitle className="text-base mt-2">Returned Items History</CardTitle>
                    <CardDescription>
                      Review complete collection audit logs and verified return receipts.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
};

export default OfficerDashboardPage;
