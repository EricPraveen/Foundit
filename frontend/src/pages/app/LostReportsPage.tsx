import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Plus, Lock, FileQuestion, Sparkles } from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingIndicator } from '@/components/ui/LoadingIndicator';
import { Alert } from '@/components/ui/Alert';
import { ROUTES } from '@/routes/paths';
import {
  useMyLostReports,
  LostReportCard,
  CreateLostReportModal,
  EditLostReportModal,
  ResolveLostReportModal,
  CancelLostReportModal,
  LostReportDetailModal,
  type LostReportResponse,
  type LostReportStatusFilter,
} from '@/features/lost-reports';

export interface LostReportsPageProps {
  initialOpenCreate?: boolean;
}

export const LostReportsPage: React.FC<LostReportsPageProps> = ({
  initialOpenCreate = false,
}) => {
  const {
    filteredReports,
    statusFilter,
    setStatusFilter,
    statusCounts,
    isLoading,
    error,
    refetch,
    page,
    totalPages,
    setPage,
  } = useMyLostReports();

  const navigate = useNavigate();
  const location = useLocation();

  // Section switcher & modal states
  const [activeView, setActiveView] = useState<'list' | 'report'>(initialOpenCreate ? 'report' : 'list');

  useEffect(() => {
    setActiveView(initialOpenCreate ? 'report' : 'list');
  }, [initialOpenCreate]);

  const handleOpenReport = () => {
    setActiveView('report');
  };

  const handleReturnToList = () => {
    setActiveView('list');
    if (location.pathname === ROUTES.APP.REPORT_LOST) {
      navigate(ROUTES.APP.LOST_REPORTS, { replace: true });
    }
  };
  const [selectedReport, setSelectedReport] = useState<LostReportResponse | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isResolveOpen, setIsResolveOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const filterTabs: { label: string; value: LostReportStatusFilter; count: number }[] = [
    { label: 'All Reports', value: 'ALL', count: statusCounts.ALL },
    { label: 'Active Search', value: 'ACTIVE', count: statusCounts.ACTIVE },
    { label: 'Resolved', value: 'RESOLVED', count: statusCounts.RESOLVED },
    { label: 'Recovered', value: 'RECOVERED', count: statusCounts.RECOVERED },
    { label: 'Cancelled', value: 'CANCELLED', count: statusCounts.CANCELLED },
  ];

  const handleView = (report: LostReportResponse) => {
    setSelectedReport(report);
    setIsDetailOpen(true);
  };

  const handleEdit = (report: LostReportResponse) => {
    setSelectedReport(report);
    setIsEditOpen(true);
  };

  const handleResolve = (report: LostReportResponse) => {
    setSelectedReport(report);
    setIsResolveOpen(true);
  };

  const handleCancel = (report: LostReportResponse) => {
    setSelectedReport(report);
    setIsCancelOpen(true);
  };

  return (
    <PageContainer>
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap mb-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)]">
              <Lock className="h-3 w-3 text-[var(--accent-orange)]" />
              Private Records
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            Lost Items
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Report lost belongings and track your private lost reports. Visible only to you and authorized Security Officers.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto shrink-0">
          <Link to={ROUTES.APP.MATCHES}>
            <Button variant="outline" size="sm">
              <Sparkles className="mr-1.5 h-4 w-4 text-[var(--accent-orange)]" />
              Potential Matches
            </Button>
          </Link>
        </div>
      </div>

      {/* Primary Page Section Tabs: My Lost Items & Report Lost Item */}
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
          <FileQuestion className="h-4 w-4" />
          <span>My Lost Items</span>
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
          <Plus className="h-4 w-4" />
          <span>Report Lost Item</span>
        </button>
      </div>

      {activeView === 'report' ? (
        <CreateLostReportModal
          embedded
          isOpen
          onClose={handleReturnToList}
          onSuccess={() => {
            refetch();
            handleReturnToList();
          }}
        />
      ) : (
        <>
          {/* Filter Pills Navigation */}
          <div className="mb-8 flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {filterTabs.map((tab) => {
              const isActive = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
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

          {/* Main Content Area */}
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <LoadingIndicator size="md" message="Loading your lost reports..." />
            </div>
          ) : error ? (
            <Alert variant="danger">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs">{error || 'Failed to load lost reports.'}</p>
                <Button variant="outline" size="sm" onClick={() => refetch()}>
                  Retry
                </Button>
              </div>
            </Alert>
          ) : filteredReports.length === 0 ? (
            <EmptyState
              icon={<FileQuestion className="h-10 w-10 text-slate-400" />}
              title={statusFilter === 'ALL' ? 'No lost reports submitted yet' : `No ${statusFilter.toLowerCase()} reports found`}
              description={
                statusFilter === 'ALL'
                  ? 'If you have lost an item on campus, submit a report so Security Officers can cross-reference it when found items are handed over.'
                  : `You have no lost reports with "${statusFilter}" status.`
              }
              action={
                statusFilter === 'ALL' ? (
                  <Button variant="primary" size="sm" onClick={handleOpenReport}>
                    <Plus className="mr-1.5 h-4 w-4" />
                    Submit Your First Report
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredReports.map((report: LostReportResponse) => (
                  <LostReportCard
                    key={report.id}
                    report={report}
                    onView={handleView}
                    onEdit={handleEdit}
                    onResolve={handleResolve}
                    onCancel={handleCancel}
                  />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-4 text-xs text-slate-600 dark:text-slate-400">
                  <span>
                    Page {page + 1} of {totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                      disabled={page === 0}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                      disabled={page >= totalPages - 1}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Action Modals */}

      {selectedReport && (
        <>
          <LostReportDetailModal
            report={selectedReport}
            isOpen={isDetailOpen}
            onClose={() => {
              setIsDetailOpen(false);
              setSelectedReport(null);
            }}
            onEdit={() => {
              setIsDetailOpen(false);
              setIsEditOpen(true);
            }}
            onResolve={() => {
              setIsDetailOpen(false);
              setIsResolveOpen(true);
            }}
            onCancel={() => {
              setIsDetailOpen(false);
              setIsCancelOpen(true);
            }}
          />

          <EditLostReportModal
            report={selectedReport}
            isOpen={isEditOpen}
            onClose={() => {
              setIsEditOpen(false);
              setSelectedReport(null);
            }}
            onSuccess={() => refetch()}
          />

          <ResolveLostReportModal
            report={selectedReport}
            isOpen={isResolveOpen}
            onClose={() => {
              setIsResolveOpen(false);
              setSelectedReport(null);
            }}
            onSuccess={() => refetch()}
          />

          <CancelLostReportModal
            report={selectedReport}
            isOpen={isCancelOpen}
            onClose={() => {
              setIsCancelOpen(false);
              setSelectedReport(null);
            }}
            onSuccess={() => refetch()}
          />
        </>
      )}
    </PageContainer>
  );
};

export default LostReportsPage;
