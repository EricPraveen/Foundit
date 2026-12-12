import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PackageSearch,
  FileQuestion,
  ClipboardCheck,
  Award,
  PlusCircle,
  Search,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Clock,
  AlertCircle,
  MapPin,
  Tag,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/features/auth';
import { useStudentDashboard } from '@/features/dashboard';
import { useWorkflowMode } from '@/features/workflow';
import { CategoriesList } from '@/features/categories';
import { LocationsList } from '@/features/locations';
import { Card, CardContent } from '@/components/ui/Card';
import { PageContainer } from '@/components/ui/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { ROUTES } from '@/routes/paths';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { isMode2 } = useWorkflowMode();
  const {
    stats,
    recentActivity,
    isLoading,
    errors,
    hasErrors,
    refetchAll,
    refetchSection,
  } = useStudentDashboard();

  const [activeTab, setActiveTab] = useState<'all' | 'lost' | 'found' | 'claims' | 'reputation'>('all');
  const [showReferenceDirectory, setShowReferenceDirectory] = useState<'none' | 'categories' | 'locations'>('none');

  const formatDate = (isoString?: string) => {
    if (!isoString) return '—';
    try {
      return new Date(isoString).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return isoString;
    }
  };

  const renderFoundStatusBadge = (status: string, handoverStatus?: string) => {
    if (handoverStatus === 'WITH_FINDER') {
      return <Badge variant="warning" size="sm">Still with Finder</Badge>;
    }
    if (handoverStatus === 'OVERDUE') {
      return <Badge variant="danger" size="sm">Overdue (7-Day Policy)</Badge>;
    }
    if (handoverStatus === 'SELF_CONFIRMED' && status === 'AVAILABLE') {
      return <Badge variant="success" size="sm">Handed Over to Security</Badge>;
    }
    switch (status) {
      case 'AVAILABLE':
        return <Badge variant="success" size="sm">Available at Counter</Badge>;
      case 'PENDING_HANDOVER':
        return <Badge variant="warning" size="sm">Handover Pending</Badge>;
      case 'CLAIM_PENDING':
        return <Badge variant="info" size="sm">Claim Pending</Badge>;
      case 'CLAIMED':
        return <Badge variant="info" size="sm">Claimed</Badge>;
      case 'COMPLETED':
      case 'RETURNED':
        return <Badge variant="default" size="sm">{status === 'COMPLETED' ? 'Completed' : 'Returned to Owner'}</Badge>;
      default:
        return <Badge variant="default" size="sm">{status}</Badge>;
    }
  };

  const renderLostStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge variant="warning" size="sm">Searching (Active)</Badge>;
      case 'RESOLVED':
      case 'RECOVERED':
        return <Badge variant="success" size="sm">Recovered</Badge>;
      case 'CANCELLED':
        return <Badge variant="default" size="sm">Cancelled</Badge>;
      default:
        return <Badge variant="default" size="sm">{status}</Badge>;
    }
  };

  const renderClaimStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="warning" size="sm">{isMode2 ? 'Claim Submitted' : 'Under Review'}</Badge>;
      case 'APPROVED':
        return <Badge variant="success" size="sm">Approved for Pickup</Badge>;
      case 'COMPLETED':
        return <Badge variant="info" size="sm">Collected</Badge>;
      case 'NOT_FULFILLED':
        return <Badge variant="default" size="sm">Not Fulfilled</Badge>;
      case 'REJECTED':
        return <Badge variant="danger" size="sm">Rejected</Badge>;
      case 'CANCELLED':
        return <Badge variant="default" size="sm">Cancelled</Badge>;
      default:
        return <Badge variant="default" size="sm">{status}</Badge>;
    }
  };

  return (
    <PageContainer>
      {/* 1. Editorial Hero Introduction */}
      <section className="mb-8 sm:mb-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        <div className="lg:col-span-8 rounded-2xl sm:rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-8 lg:p-9 flex flex-col justify-between gap-5 sm:gap-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="inline-flex items-center gap-2">
                <Badge variant="brand" size="sm" dot>Student</Badge>
                <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)] font-medium">
                  University of Moratuwa &bull; {isMode2 ? 'Student-Reported Collection' : 'Central Custody'}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => refetchAll()}
                disabled={isLoading}
                className="text-xs"
              >
                <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.1] break-words">
              Welcome back, {user?.fullName || 'Student'}
              <span className="text-[var(--accent-orange)]">.</span>
            </h1>

            <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {isMode2
                ? 'Report found or lost items, discover matches across campus, collect your item from the University Security Office offline, and confirm pickup in CampusFind.'
                : 'Manage your private lost reports, track items handed in at the Central Security Desk, and review potential matches verified by university custody.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link to={ROUTES.APP.REPORT_LOST}>
              <Button variant="primary" size="md" leftIcon={<PlusCircle className="h-4 w-4" />}>
                Report Lost Item
              </Button>
            </Link>
            <Link to={ROUTES.APP.REPORT_FOUND}>
              <Button variant="outline" size="md" leftIcon={<PackageSearch className="h-4 w-4" />}>
                Report Found Item
              </Button>
            </Link>
            <Link to={ROUTES.APP.BROWSE_LOST_ITEMS}>
              <Button variant="ghost" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Browse Lost Items
              </Button>
            </Link>
            <Link to={ROUTES.APP.BROWSE_FOUND_ITEMS}>
              <Button variant="ghost" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Browse Found Items
              </Button>
            </Link>
          </div>
        </div>

        {/* Contrast Obsidian Reputation & Custody Panel */}
        <div className="lg:col-span-4 rounded-2xl sm:rounded-[20px] bg-[var(--bg-dark-surface)] text-[#F5F7F2] p-5 sm:p-8 border border-white/10 shadow-bento flex flex-col justify-between gap-5 sm:gap-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#9CA396] font-semibold">
                Reputation Standing
              </span>
              {isLoading && stats.reputationBalance === null ? (
                <Skeleton className="h-10 w-24 mt-2 bg-white/10" />
              ) : errors.reputation ? (
                <div className="mt-2 flex items-center gap-2 text-xs text-rose-300">
                  <AlertCircle className="h-4 w-4" />
                  <span>Unavailable</span>
                  <button
                    onClick={() => refetchSection('reputation')}
                    className="underline text-[#D4E759] font-medium"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                  <span className="text-4xl sm:text-5xl font-bold tracking-tight text-[#F5F7F2] tabular-nums">
                    {stats.reputationBalance ?? 0}
                  </span>
                  <span className="text-xs font-semibold text-[#D4E759] bg-[#D4E759]/15 border border-[#D4E759]/30 px-2.5 py-1 rounded-full">
                    ({stats.reputationTotalEarned ?? 0} earned)
                  </span>
                  {(stats.reputationReservedBalance ?? 0) > 0 && (
                    <span className="text-xs font-medium text-amber-300 bg-white/10 px-2.5 py-1 rounded-full">
                      {stats.reputationReservedBalance} reserved
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4E759] text-[#0A0D09] shadow-fern-sm">
              <Award className="h-5 w-5" />
            </div>
          </div>

          <div className="border-t border-white/10 pt-4 space-y-3">
            <div className="flex items-start gap-2.5 text-xs text-[#9CA396] leading-relaxed">
              <ShieldCheck className="h-4 w-4 text-[#D4E759] shrink-0 mt-0.5" />
              <span>
                {isMode2
                  ? 'Points are reserved after Security Office handover and credited once the owner confirms collection.'
                  : 'Points are awarded only after physical handover confirmation by Security Officers.'}
              </span>
            </div>
            <Link
              to={ROUTES.APP.PROFILE}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4E759] hover:underline"
            >
              View standing &amp; profile <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Partial Errors Banner */}
      {hasErrors && (
        <Alert variant="warning" title="Some dashboard data could not be refreshed" className="mb-8">
          <div className="text-xs space-y-1">
            {errors.reputation && <p>&bull; Reputation: {errors.reputation}</p>}
            {errors.foundReports && <p>&bull; Found Reports: {errors.foundReports}</p>}
            {errors.lostReports && <p>&bull; Lost Reports: {errors.lostReports}</p>}
            {errors.matches && <p>&bull; Potential Matches: {errors.matches}</p>}
            {errors.claims && <p>&bull; Claims: {errors.claims}</p>}
          </div>
        </Alert>
      )}

      {/* 2. Oversized Editorial Statistics Strip */}
      <section className="mb-10 sm:mb-12 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--border-subtle)] overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px">
          {/* My Lost Reports */}
          <div className="bg-[var(--bg-elevated)] p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                My Lost Reports
              </span>
              <FileQuestion className="h-4 w-4 text-[var(--text-secondary)]" />
            </div>
            {isLoading && stats.lostReportsCount === null ? (
              <Skeleton className="h-10 w-16" />
            ) : errors.lostReports ? (
              <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400">
                <span>Unavailable</span>
                <button onClick={() => refetchSection('lostReports')} className="underline font-semibold text-[var(--accent-orange)]">
                  Retry
                </button>
              </div>
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
                  {stats.lostReportsCount ?? 0}
                </span>
                <span className="text-xs text-[var(--text-secondary)]">filed</span>
              </div>
            )}
            <Link to={ROUTES.APP.LOST_REPORTS} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] hover:underline">
              Manage private reports <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* My Found Reports */}
          <div className="bg-[var(--bg-elevated)] p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                My Found Reports
              </span>
              <PackageSearch className="h-4 w-4 text-[var(--text-secondary)]" />
            </div>
            {isLoading && stats.foundReportsCount === null ? (
              <Skeleton className="h-10 w-16" />
            ) : errors.foundReports ? (
              <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400">
                <span>Unavailable</span>
                <button onClick={() => refetchSection('foundReports')} className="underline font-semibold text-[var(--accent-text)]">
                  Retry
                </button>
              </div>
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
                  {stats.foundReportsCount ?? 0}
                </span>
                <span className="text-xs text-[var(--text-secondary)]">submitted</span>
              </div>
            )}
            <Link to={ROUTES.APP.MY_FOUND_REPORTS} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] hover:underline">
              Track handovers <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Potential Matches */}
          <div className="bg-[var(--bg-elevated)] p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                Potential Matches
              </span>
              <Sparkles className="h-4 w-4 text-[var(--accent-text)]" />
            </div>
            {isLoading && stats.matchesCount === null ? (
              <Skeleton className="h-10 w-16" />
            ) : errors.matches ? (
              <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400">
                <span>Unavailable</span>
                <button onClick={() => refetchSection('matches')} className="underline font-semibold text-[var(--accent-text)]">
                  Retry
                </button>
              </div>
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-bold tracking-tight text-[var(--accent-text)] tabular-nums">
                  {stats.matchesCount ?? 0}
                </span>
                <span className="text-xs text-[var(--text-secondary)]">matched</span>
              </div>
            )}
            <Link to={ROUTES.APP.MATCHES} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] hover:underline">
              Inspect matches <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Active Claims */}
          <div className="bg-[var(--bg-elevated)] p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                My Claims
              </span>
              <ClipboardCheck className="h-4 w-4 text-[var(--text-secondary)]" />
            </div>
            {isLoading && stats.claimsCount === null ? (
              <Skeleton className="h-10 w-16" />
            ) : errors.claims ? (
              <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400">
                <span>Unavailable</span>
                <button onClick={() => refetchSection('claims')} className="underline font-semibold text-[var(--accent-text)]">
                  Retry
                </button>
              </div>
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
                  {stats.claimsCount ?? 0}
                </span>
                <span className="text-xs text-[var(--text-secondary)]">claims</span>
              </div>
            )}
            <Link to={ROUTES.APP.CLAIMS} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] hover:underline">
              Review claim status <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Potential Matches & Anonymized Campus Discovery Split */}
      <section className="mb-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Potential Matches Section */}
        <div className="lg:col-span-7 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-[var(--border-subtle)]">
              <div>
                <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--accent-orange)] font-semibold">
                  Rule-Based Verification
                </span>
                <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  Your Potential Matches
                </h2>
              </div>
              <Link to={ROUTES.APP.MATCHES}>
                <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  View All
                </Button>
              </Link>
            </div>

            {recentActivity.recentMatches.length > 0 ? (
              <div className="space-y-3">
                {recentActivity.recentMatches.slice(0, 3).map((match) => (
                  <div
                    key={match.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 p-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="brand" size="sm">
                          {match.relevance} ({match.matchScore}%)
                        </Badge>
                        <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                          {match.matchedItem.title}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {match.matchedItem.locationName || 'Campus'} &bull; Found {formatDate(match.matchedItem.foundAt)}
                      </p>
                    </div>
                    <Link to={`/matches/${match.id}`} className="shrink-0">
                      <Button variant="outline" size="sm">View Match</Button>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-secondary)]/45 p-6 text-center">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  No potential matches right now
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)] max-w-md mx-auto">
                  Keep an active Lost Report updated with clear keywords. We notify you automatically once Security Officers confirm custody of a matching item.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Browse Lost Items Discovery Card */}
        <div className="lg:col-span-5 rounded-[24px] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--accent-orange)] font-semibold">
                Shared Campus Board
              </span>
              <Search className="h-4 w-4 text-[var(--text-secondary)]" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Browse Lost Items
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              Spot something someone lost on campus? Browse anonymized community listings by category or location without exposing reporter privacy.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]">
                Keyword Search
              </span>
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]">
                Category &amp; Location Filters
              </span>
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]">
                Zero Personal PII
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Link to={ROUTES.APP.BROWSE_LOST_ITEMS}>
              <Button variant="dark" size="md" className="w-full" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Browse Lost Items
              </Button>
            </Link>
            <Link to={ROUTES.APP.BROWSE_FOUND_ITEMS}>
              <Button variant="outline" size="md" className="w-full bg-[var(--bg-elevated)]" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Browse Found Items
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Recent Student Activity */}
      <section className="mb-12">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Recent Student Activity</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Your recent reports, claims, and verified reputation awards
            </p>
          </div>

          {/* Segmented Pill Controls */}
          <div className="flex max-w-full items-center gap-1 bg-[var(--bg-secondary)] p-1 rounded-full border border-[var(--border-subtle)] overflow-x-auto custom-scrollbar">
            {(['all', 'lost', 'found', 'claims', 'reputation'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-[#090B09] text-[#F5F7F2] dark:bg-[var(--accent-orange)] dark:text-[#0A0D09] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab === 'all' && 'All'}
                {tab === 'lost' && 'Lost'}
                {tab === 'found' && 'Found'}
                {tab === 'claims' && 'Claims'}
                {tab === 'reputation' && 'Points'}
              </button>
            ))}
          </div>
        </div>

        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && (
          <div className="space-y-3">
            {/* 1. Lost Reports */}
            {(activeTab === 'all' || activeTab === 'lost') &&
              recentActivity.recentLostReports.map((report) => (
                <Card key={report.id} hoverable>
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--bg-secondary)] text-[var(--accent-orange)] shrink-0">
                        <FileQuestion className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-[var(--text-primary)]">{report.title}</span>
                          <Badge variant="default" size="sm">Lost Report</Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)] mt-1">
                          <span>Category: <strong className="text-[var(--text-primary)]">{report.category?.name || 'General'}</strong></span>
                          <span>&bull;</span>
                          <span>Location: <strong className="text-[var(--text-primary)]">{report.location?.name || 'Campus'}</strong></span>
                          <span>&bull;</span>
                          <span>Lost: {formatDate(report.lostAt)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      {renderLostStatusBadge(report.status)}
                      <Link
                        to={ROUTES.APP.LOST_REPORTS}
                        className="text-xs font-semibold text-[var(--accent-orange)] hover:underline"
                      >
                        View &rarr;
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}

            {/* 2. Found Reports */}
            {(activeTab === 'all' || activeTab === 'found') &&
              recentActivity.recentFoundReports.map((item) => (
                <Card key={item.id} hoverable>
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--bg-secondary)] text-[var(--text-primary)] shrink-0">
                        <PackageSearch className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-[var(--text-primary)]">{item.title}</span>
                          <Badge variant="default" size="sm">Found Report</Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)] mt-1">
                          <span>Category: <strong className="text-[var(--text-primary)]">{item.category?.name || 'General'}</strong></span>
                          <span>&bull;</span>
                          <span>Location: <strong className="text-[var(--text-primary)]">{item.location?.name || 'Campus'}</strong></span>
                          <span>&bull;</span>
                          <span>Reported: {formatDate(item.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      {renderFoundStatusBadge(item.status, item.handoverStatus)}
                      <Link
                        to={ROUTES.APP.MY_FOUND_REPORTS}
                        className="text-xs font-semibold text-[var(--accent-orange)] hover:underline"
                      >
                        Details &rarr;
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}

            {/* 3. Claims */}
            {(activeTab === 'all' || activeTab === 'claims') &&
              recentActivity.recentClaims.map((claim) => (
                <Card key={claim.id} hoverable>
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--bg-secondary)] text-[var(--accent-orange)] shrink-0">
                        <ClipboardCheck className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-[var(--text-primary)]">
                            Claim for: {claim.foundItemTitle || 'Found Item'}
                          </span>
                          <Badge variant="default" size="sm">Claim</Badge>
                        </div>
                        <div className="text-xs text-[var(--text-secondary)] mt-1">
                          Submitted on {formatDate(claim.submittedAt)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      {renderClaimStatusBadge(claim.status)}
                      <Link
                        to={ROUTES.APP.CLAIMS}
                        className="text-xs font-semibold text-[var(--accent-orange)] hover:underline"
                      >
                        Status &rarr;
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}

            {/* 4. Reputation Transactions */}
            {(activeTab === 'all' || activeTab === 'reputation') &&
              recentActivity.recentReputationTransactions.map((tx) => (
                <Card key={tx.id} hoverable>
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--bg-secondary)] text-[var(--accent-orange)] shrink-0">
                        <Award className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-[var(--text-primary)]">{tx.description}</span>
                          <Badge variant="warning" size="sm">
                            {tx.transactionType === 'FOUND_ITEM_HANDOVER'
                              ? 'Handover Reward'
                              : tx.transactionType === 'ITEM_COLLECTION'
                                ? 'Collection Reward'
                                : 'Adjustment'}
                          </Badge>
                        </div>
                        <div className="text-xs text-[var(--text-secondary)] mt-1">
                          Awarded on {formatDate(tx.createdAt)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-end">
                      <span className="text-sm font-bold text-[var(--accent-orange)] bg-[var(--bg-secondary)] px-3 py-1 rounded-full border border-[var(--border-subtle)]">
                        +{tx.points} pts
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}

            {/* Empty State */}
            {((activeTab === 'all' &&
              recentActivity.recentLostReports.length === 0 &&
              recentActivity.recentFoundReports.length === 0 &&
              recentActivity.recentClaims.length === 0 &&
              recentActivity.recentReputationTransactions.length === 0) ||
              (activeTab === 'lost' && recentActivity.recentLostReports.length === 0) ||
              (activeTab === 'found' && recentActivity.recentFoundReports.length === 0) ||
              (activeTab === 'claims' && recentActivity.recentClaims.length === 0) ||
              (activeTab === 'reputation' &&
                recentActivity.recentReputationTransactions.length === 0)) && (
              <EmptyState
                icon={<Clock className="h-7 w-7" />}
                title="No Recent Activity"
                description={
                  activeTab === 'lost'
                    ? "You haven't filed any lost reports yet."
                    : activeTab === 'found'
                      ? "You haven't submitted any found item reports yet."
                      : activeTab === 'claims'
                        ? "You haven't submitted any ownership claims yet."
                        : activeTab === 'reputation'
                          ? 'No reputation points have been earned yet.'
                          : 'You have no recent lost reports, found items, or claims on CampusFind.'
                }
              />
            )}
          </div>
        )}
      </section>

      {/* 5. Campus Reference Directory */}
      <section className="border-t border-[var(--border-subtle)] pt-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] tracking-tight">Campus Reference Directory</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Explore official categories and custody locations used across lost and found reports
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={showReferenceDirectory === 'categories' ? 'primary' : 'outline'}
              size="sm"
              onClick={() =>
                setShowReferenceDirectory((prev) => (prev === 'categories' ? 'none' : 'categories'))
              }
            >
              <Tag className="h-3.5 w-3.5" />
              <span>{showReferenceDirectory === 'categories' ? 'Hide Categories' : 'Browse Categories'}</span>
            </Button>
            <Button
              variant={showReferenceDirectory === 'locations' ? 'primary' : 'outline'}
              size="sm"
              onClick={() =>
                setShowReferenceDirectory((prev) => (prev === 'locations' ? 'none' : 'locations'))
              }
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>{showReferenceDirectory === 'locations' ? 'Hide Locations' : 'Browse Locations'}</span>
            </Button>
          </div>
        </div>

        {showReferenceDirectory === 'categories' && (
          <div className="mb-6">
            <CategoriesList />
          </div>
        )}

        {showReferenceDirectory === 'locations' && (
          <div className="mb-6">
            <LocationsList />
          </div>
        )}
      </section>
    </PageContainer>
  );
};

export default DashboardPage;
