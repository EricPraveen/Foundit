import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Building2,
  Lock,
  Sparkles,
  CheckCircle2,
  XCircle,
  Edit3,
  PackageSearch,
  ShieldAlert,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingIndicator } from '@/components/ui/LoadingIndicator';
import { EmptyState } from '@/components/ui/EmptyState';
import { ROUTES } from '@/routes/paths';
import { resolveImageUrl } from '@/features/found-items/services/foundItemService';
import {
  useLostReportDetails,
  EditLostReportModal,
  ResolveLostReportModal,
  CancelLostReportModal,
  type LostReportStatus,
  type LostReportImageResponse,
} from '@/features/lost-reports';

export const LostReportDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { report, isLoading, error, refetch } = useLostReportDetails(id);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isResolveOpen, setIsResolveOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const renderStatusBadge = (status: LostReportStatus) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <Badge variant="success" className="animate-pulse">
            Active Search
          </Badge>
        );
      case 'RESOLVED':
        return <Badge variant="default" className="bg-emerald-600 text-white">Resolved</Badge>;
      case 'RECOVERED':
        return <Badge variant="info">Recovered</Badge>;
      case 'CANCELLED':
        return <Badge variant="outline" className="text-slate-500 dark:text-slate-400">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex h-96 items-center justify-center">
          <LoadingIndicator size="lg" message="Loading lost report..." />
        </div>
      </PageContainer>
    );
  }

  if (error || !report) {
    return (
      <PageContainer>
        <div className="mb-6">
          <Link
            to={ROUTES.APP.LOST_REPORTS}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Lost Reports
          </Link>
        </div>
        <EmptyState
          icon={<ShieldAlert className="h-10 w-10 text-rose-500" />}
          title="Report Not Found or Access Restricted"
          description="This private lost report does not exist or you do not have permission to view it. To protect student privacy, lost reports are strictly restricted to their original submitters."
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(ROUTES.APP.LOST_REPORTS)}
            >
              Return to My Lost Reports
            </Button>
          }
        />
      </PageContainer>
    );
  }

  const isEditable = report.status === 'ACTIVE';
  const activeImage = report.images && report.images.length > 0 ? report.images[selectedImageIndex] : null;

  return (
    <PageContainer>
      {/* Navigation Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          to={ROUTES.APP.LOST_REPORTS}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Lost Reports
        </Link>

        {isEditable && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditOpen(true)}
            >
              <Edit3 className="mr-1.5 h-3.5 w-3.5" />
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsResolveOpen(true)}
              className="text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
            >
              <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
              Mark Resolved
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCancelOpen(true)}
              className="text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <XCircle className="mr-1.5 h-3.5 w-3.5" />
              Cancel Report
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {/* Title & Metadata Strip (Fernly Bento card) */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-bento">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              {renderStatusBadge(report.status)}
              <Badge variant="default">{report.category?.name}</Badge>
              <Badge variant="outline" className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60">
                <Lock className="h-3 w-3" />
                <span>Private to Owner & Officers</span>
              </Badge>
            </div>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
              Report Ref: <code className="font-mono text-slate-700 dark:text-slate-300 font-semibold">{report.id}</code>
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {report.title}
          </h1>

          {/* Photo Gallery */}
          <div className="mt-6">
            <div className="relative aspect-video max-h-96 w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-center">
              {activeImage ? (
                <img
                  src={resolveImageUrl(activeImage.publicUrl)}
                  alt={report.title}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 p-6 text-center">
                  <PackageSearch className="h-14 w-14 stroke-[1.5]" />
                  <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">No photos attached</p>
                </div>
              )}
            </div>

            {report.images && report.images.length > 1 && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                {report.images.map((img: LostReportImageResponse, idx: number) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImageIndex === idx
                        ? 'border-emerald-600 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveImageUrl(img.publicUrl)}
                      alt={`Thumbnail ${idx + 1}`}
                      className="h-16 w-16 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Core Info Grid (Bento style) */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 p-5 border border-slate-200/60 dark:border-slate-700/60 text-xs">
            <div className="space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Lost Location
              </span>
              <p className="text-slate-900 dark:text-slate-100 font-medium pl-5.5">{report.location?.name}</p>
              {report.specificLocation && (
                <p className="text-slate-500 dark:text-slate-400 pl-5.5 text-[11px]">{report.specificLocation}</p>
              )}
            </div>

            <div className="space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Time When Lost
              </span>
              <p className="text-slate-900 dark:text-slate-100 font-medium pl-5.5">
                {new Date(report.lostAt).toLocaleString()}
              </p>
              <p className="text-slate-500 dark:text-slate-400 pl-5.5 text-[11px]">
                Reported: {new Date(report.createdAt).toLocaleString()}
              </p>
            </div>

            <div className="space-y-1 sm:col-span-2 pt-3 border-t border-slate-200/80 dark:border-slate-700/60">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Designated Security Office
              </span>
              <p className="text-slate-900 dark:text-slate-100 font-medium pl-5.5">
                {report.designatedSecurityOffice?.name}
              </p>
              {report.designatedSecurityOffice?.contactPhone && (
                <p className="text-slate-500 dark:text-slate-400 pl-5.5 text-[11px]">
                  Contact: {report.designatedSecurityOffice.contactPhone}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Item Description
            </h3>
            <div className="rounded-xl bg-white dark:bg-slate-800/30 border border-slate-200/80 dark:border-slate-700/60 p-4 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
              {report.description}
            </div>
          </div>

          {/* Distinctive Features */}
          {report.distinctiveFeatures && (
            <div className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-2 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Distinctive Features (Confidential Evidence)
              </h3>
              <div className="rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 p-4 text-xs text-amber-950 dark:text-amber-200 leading-relaxed italic">
                {report.distinctiveFeatures}
              </div>
            </div>
          )}

          {/* Resolution Details */}
          {report.status === 'RESOLVED' && report.resolutionNotes && (
            <div className="mt-6 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/40 p-5 text-xs text-emerald-950 dark:text-emerald-200">
              <div className="flex items-center gap-2 font-bold mb-1">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Resolution Note</span>
              </div>
              <p className="leading-relaxed pl-6">{report.resolutionNotes}</p>
            </div>
          )}

          {/* Cancellation Details */}
          {report.status === 'CANCELLED' && report.cancellationReason && (
            <div className="mt-6 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 p-5 text-xs text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100 mb-1">
                <XCircle className="h-4 w-4 text-slate-500" />
                <span>Cancellation Reason</span>
              </div>
              <p className="leading-relaxed pl-6">{report.cancellationReason}</p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <EditLostReportModal
        report={report}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSuccess={() => refetch()}
      />

      <ResolveLostReportModal
        report={report}
        isOpen={isResolveOpen}
        onClose={() => setIsResolveOpen(false)}
        onSuccess={() => refetch()}
      />

      <CancelLostReportModal
        report={report}
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        onSuccess={() => refetch()}
      />
    </PageContainer>
  );
};

export default LostReportDetailPage;
