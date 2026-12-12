import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { PlusCircle, PackageSearch, RefreshCw, Shield, Search, X } from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { ROUTES } from '@/routes/paths';
import {
  useMyFoundReports,
  useSecurityOffice,
  HandoverGuidanceNotice,
  MyFoundReportCard,
  ReportFoundItemModal,
  EditFoundItemModal,
  FoundItemDetailModal,
  type FoundItemResponse,
  type StatusTab,
} from '@/features/found-items';
import { useWorkflowMode } from '@/features/workflow';

export interface MyFoundReportsPageProps {
  initialOpenCreate?: boolean;
}

export const MyFoundReportsPage: React.FC<MyFoundReportsPageProps> = ({
  initialOpenCreate = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlLostReportId = searchParams.get('lostReportId');
  const [activeView, setActiveView] = useState<'list' | 'report'>(
    initialOpenCreate || Boolean(urlLostReportId) ? 'report' : 'list'
  );
  const [editingReport, setEditingReport] = useState<FoundItemResponse | null>(null);
  const [selectedDetailItemId, setSelectedDetailItemId] = useState<string | null>(null);
  const [showGuidance, setShowGuidance] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setActiveView(initialOpenCreate || Boolean(urlLostReportId) ? 'report' : 'list');
  }, [initialOpenCreate, urlLostReportId]);

  const handleOpenReport = () => {
    setActiveView('report');
  };

  const handleClearLinkedLostReport = () => {
    if (searchParams.has('lostReportId')) {
      const next = new URLSearchParams(searchParams);
      next.delete('lostReportId');
      setSearchParams(next, { replace: true });
    }
  };

  const handleReturnToList = () => {
    setActiveView('list');
    handleClearLinkedLostReport();
    if (location.pathname === ROUTES.APP.REPORT_FOUND) {
      navigate(ROUTES.APP.MY_FOUND_REPORTS, { replace: true });
    }
  };

  const {
    filteredReports,
    activeStatusTab,
    setActiveStatusTab,
    statusCounts,
    isLoading,
    error,
    actionLoadingId,
    cancelReport,
    confirmHandover,
    updateReport,
    uploadImage,
    deleteImage,
    refetch,
  } = useMyFoundReports();

  const visibleReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredReports;
    return filteredReports.filter((r) =>
      [r.title, r.description, r.categoryName, r.locationName, r.specificLocation]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q))
    );
  }, [filteredReports, searchQuery]);

  const { office } = useSecurityOffice();
  const { isMode2 } = useWorkflowMode();

  const tabs: { label: string; value: StatusTab; count: number }[] = [
    { label: 'All Reports', value: 'ALL', count: statusCounts.ALL },
    ...(isMode2 || statusCounts.WITH_FINDER > 0
      ? [{ label: 'Still with Finder', value: 'WITH_FINDER' as StatusTab, count: statusCounts.WITH_FINDER }]
      : []),
    ...(isMode2 || statusCounts.SELF_CONFIRMED > 0
      ? [{ label: 'Handed Over', value: 'SELF_CONFIRMED' as StatusTab, count: statusCounts.SELF_CONFIRMED }]
      : []),
    ...(isMode2 || statusCounts.OVERDUE > 0
      ? [{ label: 'Overdue', value: 'OVERDUE' as StatusTab, count: statusCounts.OVERDUE }]
      : []),
    ...(!isMode2 || statusCounts.PENDING > 0
      ? [{ label: 'Pending Handover', value: 'PENDING' as StatusTab, count: statusCounts.PENDING }]
      : []),
    ...(!isMode2 || statusCounts.CONFIRMED > 0
      ? [{ label: 'Confirmed in Custody', value: 'CONFIRMED' as StatusTab, count: statusCounts.CONFIRMED }]
      : []),
    { label: 'Cancelled', value: 'CANCELLED', count: statusCounts.CANCELLED },
  ];

  return (
    <PageContainer>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap mb-2">
            <Badge variant="brand" size="sm" dot>
              Official Custody Tracking
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            Found Items
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Report items you discovered on campus and track physical handover verification with the Central Security Office.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowGuidance((v) => !v)}
            className="text-xs"
          >
            <Shield className="mr-1.5 h-4 w-4 text-[var(--accent-orange)]" />
            Handover Info
          </Button>
          {activeView === 'list' && (
            <Button variant="outline" size="sm" onClick={refetch} disabled={isLoading}>
              <RefreshCw className={`mr-1.5 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          )}
        </div>
      </div>

      {/* Primary Page Section Tabs: My Found Reports & Report Found Item */}
      <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-4">
        <button
          type="button"
          onClick={handleReturnToList}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all border ${
            activeView === 'list'
              ? 'bg-[#090B09] text-[#F5F7F2] border-[#090B09] dark:bg-[var(--accent-orange)] dark:text-[#0A0D09] dark:border-[var(--accent-orange)] shadow-fern-sm'
              : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
          }`}
        >
          <PackageSearch className="h-4 w-4" />
          <span>My Found Reports</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              activeView === 'list'
                ? 'bg-white/20 text-[#F5F7F2] dark:bg-[#0A0D09]/15 dark:text-[#0A0D09]'
                : 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
            }`}
          >
            {statusCounts.ALL}
          </span>
        </button>
        <button
          type="button"
          onClick={handleOpenReport}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all border ${
            activeView === 'report'
              ? 'bg-[var(--accent-orange)] text-[#0A0D09] border-[var(--accent-orange)] shadow-fern-sm'
              : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-secondary)]'
          }`}
        >
          <PlusCircle className="h-4 w-4" />
          <span>Report Found Item</span>
        </button>
      </div>

      {showGuidance && (
        <div className="mb-6">
          <HandoverGuidanceNotice office={office} />
        </div>
      )}

      {activeView === 'report' ? (
        <ReportFoundItemModal
          embedded
          isOpen
          initialLinkedLostReportId={urlLostReportId}
          onClearLinkedLostReport={handleClearLinkedLostReport}
          onClose={handleReturnToList}
          onSuccess={() => {
            refetch();
          }}
        />
      ) : (
        <>
          {/* Search Box */}
          <div className="relative mb-4 max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search my found reports by item, category or location..."
              aria-label="Search my found reports"
              className="h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-10 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--accent-orange)]/40 focus:border-[var(--accent-orange)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Status Filter Pills */}
          <div className="mb-8 flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {tabs.map((tab) => {
              const isActive = activeStatusTab === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveStatusTab(tab.value)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all border ${
                    isActive
                      ? 'bg-[#090B09] text-[#F5F7F2] border-[#090B09] dark:bg-[var(--accent-orange)] dark:text-[#0A0D09] dark:border-[var(--accent-orange)] shadow-fern-sm'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-[#F5F7F2] dark:bg-[#0A0D09]/15 dark:text-[#0A0D09]'
                        : 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(2)].map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                >
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ))}
            </div>
          ) : error ? (
            <Alert variant="danger" title="Error loading found reports">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs">{error}</span>
                <Button variant="outline" size="sm" onClick={refetch}>
                  Retry
                </Button>
              </div>
            </Alert>
          ) : visibleReports.length === 0 ? (
            <EmptyState
              icon={<PackageSearch className="h-10 w-10 text-slate-400" />}
              title={
                searchQuery.trim()
                  ? `No found reports match "${searchQuery.trim()}"`
                  : activeStatusTab === 'ALL'
                  ? 'No found item reports submitted yet'
                  : `No ${activeStatusTab.toLowerCase()} found reports`
              }
              description="If you find a lost item on campus, submit a report here and bring it to the Central Security Desk. Confirmed items are matched automatically against active Lost Reports."
              action={
                activeStatusTab === 'ALL' ? (
                  <Button variant="primary" size="sm" onClick={handleOpenReport}>
                    <PlusCircle className="mr-1.5 h-4 w-4" />
                    Report Found Item
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleReports.map((report) => (
                <MyFoundReportCard
                  key={report.id}
                  report={report}
                  isActionLoading={actionLoadingId === report.id}
                  onViewDetails={(id) => setSelectedDetailItemId(id)}
                  onEdit={setEditingReport}
                  onCancel={cancelReport}
                  onConfirmHandover={confirmHandover}
                  onUploadImage={uploadImage}
                  onDeleteImage={deleteImage}
                />
              ))}
            </div>
          )}
        </>
      )}

      {editingReport && (
        <EditFoundItemModal
          isOpen={Boolean(editingReport)}
          onClose={() => setEditingReport(null)}
          item={editingReport}
          onSave={updateReport}
        />
      )}

      {selectedDetailItemId && (
        <FoundItemDetailModal
          itemId={selectedDetailItemId}
          isOpen={Boolean(selectedDetailItemId)}
          onClose={() => setSelectedDetailItemId(null)}
        />
      )}
    </PageContainer>
  );
};

export default MyFoundReportsPage;
