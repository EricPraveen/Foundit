import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Shield,
  Layers,
  MapPin,
  Award,
  ScrollText,
  Settings,
  PackageSearch,
  Clock,
  ClipboardCheck,
  PackageCheck,
  Archive,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  GitBranch,
  CheckCircle2,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { useAdminDashboard, adminService, type AdminOversightSummaryResponse } from '@/features/admin';
import type { FoundItemResponse } from '@/features/found-items';
import { useWorkflowMode } from '@/features/workflow';
import { ROUTES } from '@/routes/paths';

export const AdminDashboardPage: React.FC = () => {
  const { data: metrics, isLoading, isError, error, refetch, isFetching } =
    useAdminDashboard();
  const { isMode2 } = useWorkflowMode();

  const [oversightSummary, setOversightSummary] = React.useState<AdminOversightSummaryResponse | null>(null);
  const [attentionReports, setAttentionReports] = React.useState<FoundItemResponse[]>([]);
  const [overrideTarget, setOverrideTarget] = React.useState<{
    item: FoundItemResponse;
    action: 'complete' | 'resolve_overdue_handed' | 'resolve_overdue_close';
  } | null>(null);
  const [overrideReason, setOverrideReason] = React.useState('');
  const [isOverriding, setIsOverriding] = React.useState(false);
  const [oversightFeedback, setOversightFeedback] = React.useState<string | null>(null);

  const loadOversight = React.useCallback(async () => {
    if (typeof adminService.getOversightSummary === 'function') {
      try {
        const sum = await adminService.getOversightSummary();
        setOversightSummary(sum);
      } catch {
        // Optional oversight stats
      }
    }
    if (typeof adminService.listOversightReports === 'function') {
      try {
        const rep = await adminService.listOversightReports({ attentionOnly: true, page: 0, size: 10 });
        setAttentionReports(rep.content || []);
      } catch {
        // Optional attention list
      }
    }
  }, []);

  React.useEffect(() => {
    void loadOversight();
  }, [loadOversight]);

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideTarget || overrideReason.trim().length < 5) return;
    setIsOverriding(true);
    try {
      if (overrideTarget.action === 'complete') {
        await adminService.overrideCompleteFoundItem(overrideTarget.item.id, {
          creditReservedPoints: true,
          reason: overrideReason.trim(),
        });
      } else {
        await adminService.resolveOverdueFoundItem(overrideTarget.item.id, {
          markHandedOver: overrideTarget.action === 'resolve_overdue_handed',
          reason: overrideReason.trim(),
        });
      }
      setOversightFeedback(`Administrative action recorded for "${overrideTarget.item.title}".`);
      setOverrideTarget(null);
      setOverrideReason('');
      await Promise.all([refetch(), loadOversight()]);
    } finally {
      setIsOverriding(false);
    }
  };

  return (
    <PageContainer>
      {/* Editorial Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between p-7 sm:p-8 rounded-[22px] bg-[var(--bg-dark)] text-[#F5F7F2] border border-white/10">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <Badge variant="brand" size="sm" dot>Super Admin</Badge>
            <Badge variant={isMode2 ? 'warning' : 'info'} size="sm">
              <GitBranch className="mr-1 h-3 w-3" />
              {isMode2 ? 'Mode 2: Student-Reported / Security Collection' : 'Mode 1: Security-Managed'}
            </Badge>
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#9CA396] font-medium">
              Platform Governance
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F7F2] leading-tight">
            System Administration
          </h1>
          <p className="mt-1.5 text-sm text-[#9CA396]">
            CampusFind platform governance, security officer provisioning, taxonomies, and audit trail
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <Link to={ROUTES.ADMIN.SYSTEM_CONFIG}>
            <Button variant="primary" size="sm">
              <Settings className="mr-1.5 h-4 w-4" />
              Switch Mode
            </Button>
          </Link>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void refetch();
              void loadOversight();
            }}
            disabled={isFetching}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh Stats
          </Button>
        </div>
      </div>

      {isError && (
        <Alert variant="danger" title="Failed to Load Operational Statistics" className="mb-6">
          {error ||
            'Unable to fetch administrative aggregates. Please verify connection and administrator privileges.'}
        </Alert>
      )}

      {/* Metrics Section */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-2xl bg-[var(--bg-secondary)] animate-pulse border border-[var(--border-subtle)]"
            />
          ))}
        </div>
      ) : metrics ? (
        <div className="space-y-8 mb-10">
          {/* Identity & Reference Metrics - Fernly Bento Grid */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3.5 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-50/70 dark:bg-emerald-950/300" />
              Identity & Platform Reference
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-bento hover:shadow-bento-hover transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">Total Users</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-campus-50 dark:bg-campus-950/60 text-campus-700 dark:text-campus-300">
                      <Users className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-[var(--text-primary)]">{metrics.totalUsers}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    {metrics.activeUsers} active accounts
                  </p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-bento hover:shadow-bento-hover transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">Security Officers</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                      <Shield className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-[var(--text-primary)]">{metrics.totalOfficers}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">Central Security Office</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-bento hover:shadow-bento-hover transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">Categories</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                      <Layers className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-[var(--text-primary)]">{metrics.totalCategories}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">Item taxonomies</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-bento hover:shadow-bento-hover transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">Campus Locations</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300">
                      <MapPin className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-[var(--text-primary)]">{metrics.totalLocations}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">Custody reference</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-bento hover:shadow-bento-hover transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">Active Lost Reports</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                      <ClipboardCheck className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-[var(--text-primary)]">{metrics.activeLostReports}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">Private student logs</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Operational Custody Metrics - Bento Row */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3.5 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-50/70 dark:bg-blue-950/300" />
              Operational Custody & Inventory
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-bento">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">Available</span>
                    <PackageSearch className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">{metrics.availableItems}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">Held in custody</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-bento">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">Handovers</span>
                    <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">{metrics.pendingHandovers}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">Awaiting officer</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-bento">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">Claims Review</span>
                    <ClipboardCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">{metrics.pendingClaims}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">Pending review</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-bento">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">Collections</span>
                    <PackageCheck className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">{metrics.pendingCollection}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">Approved for pickup</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-bento">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">Returned</span>
                    <Archive className="h-4 w-4 text-[var(--text-secondary)]" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">{metrics.returnedItems}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">Handed back to owner</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-bento">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">Unclaimed</span>
                    <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">{metrics.unclaimedItems}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">Escalated items</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {oversightSummary && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3.5 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--accent-orange)]" />
                Mode 2 &amp; Cross-Mode Oversight
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                  <CardContent className="p-4">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">With Finders</span>
                    <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">{oversightSummary.itemsWithFinder}</p>
                    <p className="text-[10px] text-[var(--text-secondary)]">Pending drop-off</p>
                  </CardContent>
                </Card>
                <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                  <CardContent className="p-4">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">Handed Over (M2)</span>
                    <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">{oversightSummary.itemsHandedOverMode2}</p>
                    <p className="text-[10px] text-[var(--text-secondary)]">Self-attested</p>
                  </CardContent>
                </Card>
                <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                  <CardContent className="p-4">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">Overdue (7-Day)</span>
                    <p className="mt-2 text-xl font-bold text-rose-600 dark:text-rose-400">{oversightSummary.overdueHandovers}</p>
                    <p className="text-[10px] text-[var(--text-secondary)]">Admin attention</p>
                  </CardContent>
                </Card>
                <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                  <CardContent className="p-4">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">Active Claims</span>
                    <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">{oversightSummary.activeClaims}</p>
                    <p className="text-[10px] text-[var(--text-secondary)]">
                      {oversightSummary.completedClaims} completed
                      {typeof oversightSummary.multipleClaimCases === 'number' && oversightSummary.multipleClaimCases > 0
                        ? ` · ${oversightSummary.multipleClaimCases} multi-claim`
                        : ''}
                    </p>
                  </CardContent>
                </Card>
                <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                  <CardContent className="p-4">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">Reserved Points</span>
                    <p className="mt-2 text-xl font-bold text-amber-600 dark:text-amber-400">{oversightSummary.reservedPointsTotal}</p>
                    <p className="text-[10px] text-[var(--text-secondary)]">Awaiting collection</p>
                  </CardContent>
                </Card>
                <Card className="rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                  <CardContent className="p-4">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">Credited Points</span>
                    <p className="mt-2 text-xl font-bold text-emerald-600 dark:text-emerald-400">{oversightSummary.creditedPointsTotal}</p>
                    <p className="text-[10px] text-[var(--text-secondary)]">Verified ledger</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {oversightFeedback && (
            <Alert variant="success" title="Action Recorded" onClose={() => setOversightFeedback(null)}>
              <div className="flex items-center gap-2 text-xs">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{oversightFeedback}</span>
              </div>
            </Alert>
          )}

          {attentionReports.length > 0 && (
            <Card className="border-rose-300/60 dark:border-rose-900/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                  Reports Requiring Administrative Attention ({attentionReports.length})
                </CardTitle>
                <CardDescription>
                  Overdue Mode 2 handovers and escalated unclaimed items requiring audited administrative resolution.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {attentionReports.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-[var(--text-primary)]">{item.title}</span>
                        <Badge variant="danger" size="sm">{item.handoverStatus}</Badge>
                        <Badge variant="outline" size="sm">{item.availabilityStatus}</Badge>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {item.categoryName} &bull; {item.locationName} &bull; Finder: {item.finderName || 'Student'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      {item.handoverStatus === 'OVERDUE' ? (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setOverrideTarget({ item, action: 'resolve_overdue_handed' })}
                          >
                            Confirm Received
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setOverrideTarget({ item, action: 'resolve_overdue_close' })}
                          >
                            Close Report
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => setOverrideTarget({ item, action: 'complete' })}
                        >
                          Override Complete
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      ) : null}

      {/* Administration Modules Grid - Fernly Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <Card hoverable className="rounded-2xl flex flex-col justify-between border-[var(--border-subtle)] bg-[var(--bg-elevated)] group">
          <CardHeader>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-campus-50 dark:bg-campus-950/60 text-campus-800 dark:text-campus-300 mb-3 group-hover:scale-105 transition-transform">
              <Users className="h-5 w-5" />
            </div>
            <CardTitle className="text-base font-bold">User Governance</CardTitle>
            <CardDescription className="leading-relaxed">
              Inspect all registered accounts, manage account activation/deactivation, and assign roles.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Link
              to={ROUTES.ADMIN.USERS}
              className="inline-flex items-center text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              Manage Users <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </CardContent>
        </Card>

        <Card hoverable className="rounded-2xl flex flex-col justify-between border-[var(--border-subtle)] bg-[var(--bg-elevated)] group">
          <CardHeader>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 mb-3 group-hover:scale-105 transition-transform">
              <Shield className="h-5 w-5" />
            </div>
            <CardTitle className="text-base font-bold">Security Officers</CardTitle>
            <CardDescription className="leading-relaxed">
              Provision verified officers for Central Security Office and manage desk contact details.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Link
              to={ROUTES.ADMIN.OFFICERS}
              className="inline-flex items-center text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
            >
              Manage Officers <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </CardContent>
        </Card>

        <Card hoverable className="rounded-2xl flex flex-col justify-between border-[var(--border-subtle)] bg-[var(--bg-elevated)] group">
          <CardHeader>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 mb-3 group-hover:scale-105 transition-transform">
              <Layers className="h-5 w-5" />
            </div>
            <CardTitle className="text-base font-bold">Category Management</CardTitle>
            <CardDescription className="leading-relaxed">
              Configure lost and found item taxonomy categories and toggle active status.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Link
              to={ROUTES.ADMIN.CATEGORIES}
              className="inline-flex items-center text-sm font-semibold text-purple-700 dark:text-purple-400 hover:underline"
            >
              Manage Categories <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </CardContent>
        </Card>

        <Card hoverable className="rounded-2xl flex flex-col justify-between border-[var(--border-subtle)] bg-[var(--bg-elevated)] group">
          <CardHeader>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 mb-3 group-hover:scale-105 transition-transform">
              <MapPin className="h-5 w-5" />
            </div>
            <CardTitle className="text-base font-bold">Campus Locations</CardTitle>
            <CardDescription className="leading-relaxed">
              Maintain verified university zones, building locations, and custody drop points.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Link
              to={ROUTES.ADMIN.LOCATIONS}
              className="inline-flex items-center text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              Manage Locations <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </CardContent>
        </Card>

        <Card hoverable className="rounded-2xl flex flex-col justify-between border-[var(--border-subtle)] bg-[var(--bg-elevated)] group">
          <CardHeader>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 mb-3 group-hover:scale-105 transition-transform">
              <Award className="h-5 w-5" />
            </div>
            <CardTitle className="text-base font-bold">Reputation Rules</CardTitle>
            <CardDescription className="leading-relaxed">
              Calibrate points awarded for physical handovers and owner item returns per category.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Link
              to={ROUTES.ADMIN.REPUTATION_RULES}
              className="inline-flex items-center text-sm font-semibold text-amber-700 dark:text-amber-400 hover:underline"
            >
              Calibrate Rules <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </CardContent>
        </Card>

        <Card hoverable className="rounded-2xl flex flex-col justify-between border-[var(--border-subtle)] bg-[var(--bg-elevated)] group">
          <CardHeader>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--bg-secondary)] text-[var(--text-primary)] mb-3 group-hover:scale-105 transition-transform">
              <Settings className="h-5 w-5" />
            </div>
            <CardTitle className="text-base font-bold">Unclaimed Policy & Config</CardTitle>
            <CardDescription className="leading-relaxed">
              Review unclaimed escalation parameters, 24h handover reminder cycles, and storage settings.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Link
              to={ROUTES.ADMIN.SYSTEM_CONFIG}
              className="inline-flex items-center text-sm font-semibold text-[var(--text-primary)] hover:underline"
            >
              View System Policies <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </CardContent>
        </Card>

        <Card hoverable className="rounded-2xl flex flex-col justify-between md:col-span-2 lg:col-span-3 border border-emerald-500/20 dark:border-emerald-500/10 bg-gradient-to-r from-emerald-50/50 via-campus-50/30 to-transparent dark:from-emerald-950/20 dark:via-slate-900/60 group">
          <CardHeader>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 mb-3 group-hover:scale-105 transition-transform">
              <ScrollText className="h-5 w-5" />
            </div>
            <CardTitle className="text-base font-bold">System Audit Trail</CardTitle>
            <CardDescription className="leading-relaxed">
              Inspect immutable audit records tracking authentication, status changes, handovers, claims, collections, and administrative actions.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Link
              to={ROUTES.ADMIN.AUDIT_LOGS}
              className="inline-flex items-center text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              Inspect Audit Logs <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <Modal
        isOpen={overrideTarget !== null}
        onClose={() => !isOverriding && setOverrideTarget(null)}
        title="Audited Administrative Override"
        description="Super Admin action recorded in immutable audit logs without fabricating officer physical verification."
        size="md"
      >
        <form onSubmit={handleOverrideSubmit} className="space-y-4">
          <div className="text-xs text-[var(--text-secondary)]">
            Target Report: <strong className="text-[var(--text-primary)]">{overrideTarget?.item.title}</strong>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5">
              Mandatory Audit Reason *
            </label>
            <textarea
              rows={3}
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              placeholder="Document why this manual administrative override is required..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs text-[var(--text-primary)]"
              required
              minLength={5}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button type="button" variant="outline" size="sm" onClick={() => setOverrideTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isOverriding} disabled={overrideReason.trim().length < 5}>
              Confirm Override
            </Button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  );
};

export default AdminDashboardPage;
