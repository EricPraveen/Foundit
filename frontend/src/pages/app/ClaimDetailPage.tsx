import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  Clock,
  XCircle,
  AlertTriangle,
  Building2,
  Lock,
  User,
  RotateCcw,
  FileText,
  Download,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingIndicator } from '@/components/ui/LoadingIndicator';
import { EmptyState } from '@/components/ui/EmptyState';
import { OfficerNoteCallout } from '@/components/ui/OfficerNoteCallout';
import { ReferenceCodeBadge } from '@/components/ui/ReferenceCodeBadge';
import { Modal } from '@/components/ui/Modal';
import { ROUTES } from '@/routes/paths';
import {
  useClaimDetails,
  claimService,
  CancelClaimModal,
  SubmitClaimModal,
  type ClaimEvidenceResponse,
  type ClaimStatus,
  type EvidenceType,
} from '@/features/claims';

export const ClaimDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { claim, isLoading, error, refetch, downloadEvidence, isDownloading } =
    useClaimDetails(id);

  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isResubmitOpen, setIsResubmitOpen] = useState(false);
  const [isCollectionConfirmOpen, setIsCollectionConfirmOpen] = useState(false);
  const [isConfirmingCollection, setIsConfirmingCollection] = useState(false);
  const [collectionError, setCollectionError] = useState<string | null>(null);
  const [downloadingEvidenceId, setDownloadingEvidenceId] = useState<string | null>(null);

  const renderStatusBadge = (status: ClaimStatus) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge variant="warning" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{claim?.workflowMode === 'STUDENT_REPORTED_SECURITY_COLLECTION' ? 'Claim Submitted' : 'Under Review'}</span>
          </Badge>
        );
      case 'APPROVED':
        return (
          <Badge variant="success" className="flex items-center gap-1 bg-emerald-600 text-white">
            <ShieldCheck className="h-3 w-3" />
            <span>Approved for Collection</span>
          </Badge>
        );
      case 'REJECTED':
        return (
          <Badge variant="danger" className="flex items-center gap-1">
            <XCircle className="h-3 w-3" />
            <span>Rejected</span>
          </Badge>
        );
      case 'NOT_FULFILLED':
        return (
          <Badge variant="outline" className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
            <XCircle className="h-3 w-3" />
            <span>Not Fulfilled</span>
          </Badge>
        );
      case 'CANCELLED':
        return <Badge variant="outline" className="text-slate-500 dark:text-slate-400">Cancelled</Badge>;
      case 'COMPLETED':
        return (
          <Badge variant="info" className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" />
            <span>Collection Completed</span>
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatEvidenceType = (type: EvidenceType) => {
    switch (type) {
      case 'STUDENT_ID_CARD':
        return 'Student ID Card';
      case 'OWNERSHIP_PROOF':
        return 'Proof of Ownership';
      case 'ADDITIONAL_PROOF':
        return 'Additional Supporting Document';
      default:
        return type;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleDownload = async (evidenceId: string, filename: string) => {
    setDownloadingEvidenceId(evidenceId);
    try {
      await downloadEvidence(evidenceId, filename);
    } catch {
      // handled in hook
    } finally {
      setDownloadingEvidenceId(null);
    }
  };

  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex h-96 items-center justify-center">
          <LoadingIndicator size="lg" message="Loading claim details..." />
        </div>
      </PageContainer>
    );
  }

  if (error || !claim) {
    return (
      <PageContainer>
        <div className="mb-6">
          <Link
            to={ROUTES.APP.CLAIMS}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Claims
          </Link>
        </div>
        <EmptyState
          icon={<ShieldAlert className="h-10 w-10 text-rose-500" />}
          title="Claim Not Found or Access Restricted"
          description="This ownership claim does not exist or you do not have permission to access it. Claim evidence and claimant identity are protected against unauthorized enumeration."
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(ROUTES.APP.CLAIMS)}
            >
              Return to My Claims
            </Button>
          }
        />
      </PageContainer>
    );
  }

  const isPending = claim.status === 'PENDING';
  const isRejected = claim.status === 'REJECTED';
  const isMode2 = claim.workflowMode === 'STUDENT_REPORTED_SECURITY_COLLECTION';
  const canConfirmMode2Collection =
    isMode2 && isPending && claim.foundItemHandoverStatus === 'SELF_CONFIRMED';

  const handleConfirmMode2Collection = async () => {
    if (!claim) return;
    setIsConfirmingCollection(true);
    setCollectionError(null);
    try {
      await claimService.confirmStudentCollection(claim.id);
      setIsCollectionConfirmOpen(false);
      await refetch();
    } catch (err) {
      setCollectionError(err instanceof Error ? err.message : 'Failed to confirm collection.');
    } finally {
      setIsConfirmingCollection(false);
    }
  };

  return (
    <PageContainer>
      {/* Navigation Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          to={ROUTES.APP.CLAIMS}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Claims
        </Link>

        <div className="flex items-center gap-2">
          {canConfirmMode2Collection && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setCollectionError(null);
                setIsCollectionConfirmOpen(true);
              }}
            >
              <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
              I Have Collected My Item
            </Button>
          )}
          {isPending && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCancelOpen(true)}
              className="text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <XCircle className="mr-1.5 h-3.5 w-3.5" />
              Cancel Claim
            </Button>
          )}

          {isRejected && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsResubmitOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Resubmit Claim
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-bento">
          {/* Header Badges */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              {renderStatusBadge(claim.status)}
              <Badge variant="outline" className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60">
                <Lock className="h-3 w-3" />
                <span>Private Ownership Claim</span>
              </Badge>
            </div>
            <ReferenceCodeBadge type="CLAIM" id={claim.id} label="Claim ID" />
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {claim.foundItemTitle}
          </h1>

          {/* Status-specific Guidance */}
          {claim.status === 'PENDING' && isMode2 && (
            <div className="mt-5 rounded-2xl border border-amber-200/80 dark:border-amber-800/40 bg-amber-50/70 dark:bg-amber-950/20 p-5 text-xs text-amber-950 dark:text-amber-200 space-y-2">
              <p className="font-semibold text-sm">
                {claim.foundItemHandoverStatus === 'SELF_CONFIRMED'
                  ? 'Item Handed Over to Security Office — Ready for Offline Collection'
                  : 'Item Currently Still with Finder — Handover Requested'}
              </p>
              <p className="leading-relaxed">
                {claim.foundItemHandoverStatus === 'SELF_CONFIRMED'
                  ? `Visit ${claim.designatedSecurityOfficeName} with your physical University Student ID card. The Security Team verifies ownership offline before releasing the item. Once collected, click "I Have Collected My Item" above.`
                  : `The finder has been notified to physically deliver this item to ${claim.designatedSecurityOfficeName}. Once handed over, you can collect it at the Security Office and confirm collection here.`}
              </p>
              {canConfirmMode2Collection && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setCollectionError(null);
                    setIsCollectionConfirmOpen(true);
                  }}
                >
                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                  I Have Collected My Item
                </Button>
              )}
            </div>
          )}

          {claim.status === 'PENDING' && !isMode2 && (
            <div className="mt-5 rounded-2xl border border-amber-200/80 dark:border-amber-800/40 bg-amber-50/70 dark:bg-amber-950/20 p-5 text-xs text-amber-950 dark:text-amber-200">
              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-950 dark:text-amber-100">Review Pending by Security Office</p>
                  <p className="mt-1 text-amber-900 dark:text-amber-300 leading-relaxed">
                    Your claim is queued for review at{' '}
                    <strong>{claim.designatedSecurityOfficeName}</strong>. A Security Officer will inspect
                    the physical item against your description and uploaded evidence.
                  </p>
                </div>
              </div>
            </div>
          )}

          {claim.status === 'APPROVED' && (
            <div className="mt-5 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/40 bg-emerald-50/70 dark:bg-emerald-950/20 p-5 text-xs text-emerald-950 dark:text-emerald-200">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-emerald-950 dark:text-emerald-100">Ownership Confirmed — Ready for Collection</p>
                  <p className="mt-1 text-emerald-900 dark:text-emerald-300 leading-relaxed">
                    Please visit the <strong>{claim.designatedSecurityOfficeName}</strong> during working hours.
                    Bring your physical University Student ID card to collect your item.
                  </p>
                  {claim.reviewNotes && (
                    <OfficerNoteCallout
                      className="mt-3.5"
                      variant="approval"
                      label="Officer Review Notes"
                      note={claim.reviewNotes}
                      meta={claim.reviewingOfficerName ? `Reviewed by ${claim.reviewingOfficerName}` : undefined}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {claim.status === 'REJECTED' && (
            <div className="mt-5 rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/20 p-5 text-xs text-rose-950 dark:text-rose-200">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-sm text-rose-950 dark:text-rose-100">Claim Not Approved</p>
                  <p className="mt-1 text-rose-900 dark:text-rose-300 leading-relaxed">
                    The Security Officer was unable to verify ownership based on your current evidence.
                  </p>
                  {claim.rejectionReason && (
                    <OfficerNoteCallout
                      className="mt-3.5"
                      variant="rejection"
                      label="Rejection Reason"
                      note={claim.rejectionReason}
                      meta={claim.reviewingOfficerName ? `Reviewed by ${claim.reviewingOfficerName}` : undefined}
                    />
                  )}
                  <div className="mt-3">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setIsResubmitOpen(true)}
                    >
                      <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                      Submit New Claim with Fresh Evidence
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {claim.status === 'NOT_FULFILLED' && (
            <div className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-5 text-xs text-slate-700 dark:text-slate-300">
              <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">Claim Closed (Not Fulfilled)</p>
              <p className="mt-1 leading-relaxed">
                Another claimant completed physical collection for this item at the University Security Office. This claim has been closed as Not Fulfilled.
              </p>
            </div>
          )}

          {claim.status === 'COMPLETED' && (
            <div className="mt-5 rounded-2xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/20 p-5 text-xs text-blue-950 dark:text-blue-200">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-sm text-blue-950 dark:text-blue-100">Collection Completed</p>
                  <p className="mt-1 text-blue-900 dark:text-blue-300 leading-relaxed">
                    Physical handover was verified by the Security Officer and the item was returned to you.
                  </p>
                  {claim.reviewNotes && (
                    <OfficerNoteCallout
                      className="mt-3.5"
                      variant="collection"
                      label="Officer Review Notes"
                      note={claim.reviewNotes}
                      meta={claim.reviewingOfficerName ? `Reviewed by ${claim.reviewingOfficerName}` : undefined}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Details Grid (Bento style) */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 p-5 border border-slate-200/60 dark:border-slate-700/60 text-xs">
            <div className="space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Designated Security Office
              </span>
              <p className="text-slate-900 dark:text-slate-100 font-medium pl-5.5">
                {claim.designatedSecurityOfficeName}
              </p>
            </div>

            <div className="space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Submission Date
              </span>
              <p className="text-slate-900 dark:text-slate-100 font-medium pl-5.5">
                {new Date(claim.submittedAt).toLocaleString()}
              </p>
            </div>

            <div className="space-y-1 sm:col-span-2 pt-3 border-t border-slate-200/80 dark:border-slate-700/60">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <User className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Claimant Information
              </span>
              <p className="text-slate-900 dark:text-slate-100 font-medium pl-5.5">
                {claim.claimant.fullName} ({claim.claimant.email}) — Index No:{' '}
                <code className="font-mono bg-slate-200/60 dark:bg-slate-700 px-1.5 py-0.5 rounded text-[11px] text-slate-800 dark:text-slate-200">
                  {claim.claimant.indexNumber}
                </code>
              </p>
            </div>

            {claim.lostReportTitle && (
              <div className="space-y-1 sm:col-span-2 pt-3 border-t border-slate-200/80 dark:border-slate-700/60">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Linked Lost Report
                </span>
                <p className="text-slate-900 dark:text-slate-100 font-medium">
                  {claim.lostReportTitle}
                </p>
              </div>
            )}
          </div>

          {/* Ownership Description */}
          <div className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Ownership Description Provided
            </h3>
            <div className="rounded-xl bg-white dark:bg-slate-800/30 border border-slate-200/80 dark:border-slate-700/60 p-4 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
              {claim.ownershipDescription}
            </div>
          </div>

          {/* Uploaded Evidence Documents Section */}
          <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Confidential Evidence Documents ({claim.evidence.length})
            </h3>

            <div className="space-y-2.5">
              {claim.evidence.map((ev: ClaimEvidenceResponse) => (
                <div
                  key={ev.id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-800/40 p-3.5 text-xs hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="rounded-lg bg-emerald-100 dark:bg-emerald-950/80 p-2 text-emerald-700 dark:text-emerald-300 shrink-0">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {formatEvidenceType(ev.evidenceType)}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {ev.originalFilename} • {formatFileSize(ev.fileSize)}
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(ev.id, ev.originalFilename)}
                    isLoading={downloadingEvidenceId === ev.id}
                    disabled={isDownloading}
                    className="shrink-0"
                  >
                    <Download className="mr-1 h-3.5 w-3.5" />
                    Download
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CancelClaimModal
        claim={claim}
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        onSuccess={() => refetch()}
      />

      <SubmitClaimModal
        itemId={claim.foundItemId}
        itemTitle={claim.foundItemTitle}
        securityOfficeName={claim.designatedSecurityOfficeName}
        isOpen={isResubmitOpen}
        onClose={() => setIsResubmitOpen(false)}
        onSuccess={() => refetch()}
      />

      <Modal
        isOpen={isCollectionConfirmOpen}
        onClose={() => {
          if (!isConfirmingCollection) setIsCollectionConfirmOpen(false);
        }}
        title="Confirm Physical Item Collection"
        description="Only confirm after you have verified and physically collected your item from the University Security Office."
        size="md"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-amber-200 dark:border-amber-800/50 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
            Confirming collection for <strong>{claim.foundItemTitle}</strong> marks this claim as{' '}
            <strong>Completed</strong>, closes any competing claims as <strong>Not Fulfilled</strong>,
            resolves your linked lost report (if any), and releases reserved reputation points to the finder.
          </div>

          {collectionError && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-800 dark:text-rose-200">
              {collectionError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCollectionConfirmOpen(false)}
              disabled={isConfirmingCollection}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirmMode2Collection}
              isLoading={isConfirmingCollection}
            >
              Confirm Collected
            </Button>
          </div>
        </div>
      </Modal>
    </PageContainer>
  );
};

export default ClaimDetailPage;
