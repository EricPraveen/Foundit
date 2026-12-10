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
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { useAdminDashboard } from '@/features/admin';
import { ROUTES } from '@/routes/paths';

export const AdminDashboardPage: React.FC = () => {
  const { data: metrics, isLoading, isError, error, refetch, isFetching } =
    useAdminDashboard();

  return (
    <PageContainer>
      {/* Editorial Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between p-7 sm:p-8 rounded-[26px] bg-[var(--bg-dark)] text-[#F7F2EA] border border-[#2D3944]">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <Badge variant="brand" size="sm" dot>Super Admin</Badge>
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#B4ADA4] font-medium">
              Platform Governance
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#FFFCF7] leading-tight">
            System Administration
          </h1>
          <p className="mt-1.5 text-sm text-[#B4ADA4]">
            CampusFind platform governance, security officer provisioning, taxonomies, and audit trail
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="self-start sm:self-auto"
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh Stats
        </Button>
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
              className="h-28 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse border border-slate-200/80 dark:border-slate-800"
            />
          ))}
        </div>
      ) : metrics ? (
        <div className="space-y-8 mb-10">
          {/* Identity & Reference Metrics - Fernly Bento Grid */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3.5 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Identity & Platform Reference
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-bento hover:shadow-bento-hover transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Users</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-campus-50 dark:bg-campus-950/60 text-campus-700 dark:text-campus-300">
                      <Users className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{metrics.totalUsers}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {metrics.activeUsers} active accounts
                  </p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-bento hover:shadow-bento-hover transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Security Officers</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                      <Shield className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{metrics.totalOfficers}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Central Security Office</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-bento hover:shadow-bento-hover transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Categories</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                      <Layers className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{metrics.totalCategories}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Item taxonomies</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-bento hover:shadow-bento-hover transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Campus Locations</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300">
                      <MapPin className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{metrics.totalLocations}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Custody reference</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-bento hover:shadow-bento-hover transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Active Lost Reports</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                      <ClipboardCheck className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{metrics.activeLostReports}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Private student logs</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Operational Custody Metrics - Bento Row */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3.5 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              Operational Custody & Inventory
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-bento">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Available</span>
                    <PackageSearch className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{metrics.availableItems}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">Held in custody</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-bento">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Handovers</span>
                    <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{metrics.pendingHandovers}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Awaiting officer</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-bento">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Claims Review</span>
                    <ClipboardCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{metrics.pendingClaims}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Pending review</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-bento">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Collections</span>
                    <PackageCheck className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{metrics.pendingCollection}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Approved for pickup</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-bento">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Returned</span>
                    <Archive className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{metrics.returnedItems}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Handed back to owner</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-bento">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Unclaimed</span>
                    <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{metrics.unclaimedItems}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Escalated items</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      ) : null}

      {/* Administration Modules Grid - Fernly Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <Card hoverable className="rounded-2xl flex flex-col justify-between border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 group">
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

        <Card hoverable className="rounded-2xl flex flex-col justify-between border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 group">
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

        <Card hoverable className="rounded-2xl flex flex-col justify-between border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 group">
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

        <Card hoverable className="rounded-2xl flex flex-col justify-between border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 group">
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

        <Card hoverable className="rounded-2xl flex flex-col justify-between border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 group">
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

        <Card hoverable className="rounded-2xl flex flex-col justify-between border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 group">
          <CardHeader>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 mb-3 group-hover:scale-105 transition-transform">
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
              className="inline-flex items-center text-sm font-semibold text-slate-700 dark:text-slate-300 hover:underline"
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
    </PageContainer>
  );
};

export default AdminDashboardPage;
