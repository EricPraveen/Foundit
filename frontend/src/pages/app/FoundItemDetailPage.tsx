import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Building2, ShieldCheck, PackageSearch, CheckCircle2, Clock } from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { LoadingIndicator } from '@/components/ui/LoadingIndicator';
import { Card, CardContent } from '@/components/ui/Card';
import { ReferenceCodeBadge } from '@/components/ui/ReferenceCodeBadge';
import { useAuth } from '@/features/auth';
import { useFoundItemDetails } from '@/features/found-items/hooks/useFoundItemDetails';
import { foundItemService, resolveImageUrl } from '@/features/found-items/services/foundItemService';
import { ROUTES } from '@/routes/paths';

export const FoundItemDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { item, isLoading, error, isOwner, refetch } = useFoundItemDetails(id);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [showHandoverModal, setShowHandoverModal] = useState(false);
  const [isConfirmingHandover, setIsConfirmingHandover] = useState(false);
  const [handoverError, setHandoverError] = useState<string | null>(null);
  const backRoute = user?.role === 'SECURITY_OFFICER' ? ROUTES.OFFICER.FOUND_ITEMS : ROUTES.APP.MY_FOUND_REPORTS;

  const handleConfirmHandover = async () => {
    if (!item || isConfirmingHandover) return;
    setIsConfirmingHandover(true);
    setHandoverError(null);
    try {
      await foundItemService.confirmStudentHandover(item.id);
      setShowHandoverModal(false);
      await refetch();
    } catch (err) {
      setHandoverError(err instanceof Error ? err.message : 'Failed to confirm handover.');
    } finally {
      setIsConfirmingHandover(false);
    }
  };

  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex h-96 items-center justify-center">
          <LoadingIndicator size="lg" message="Loading found item..." />
        </div>
      </PageContainer>
    );
  }

  if (error || !item) {
    return (
      <PageContainer>
        <div className="max-w-2xl mx-auto py-12">
          <Alert variant="danger">
            <p className="font-medium text-sm">Failed to load item</p>
            <p className="mt-1 text-xs">{error || 'Found item was not found or is not accessible.'}</p>
          </Alert>
          <div className="mt-4">
            <Link to={backRoute}>
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back to Found Reports
              </Button>
            </Link>
          </div>
        </div>
      </PageContainer>
    );
  }

  const activeImage = item.images && item.images.length > 0 ? item.images[selectedImageIndex] : null;

  return (
    <PageContainer>
      {/* Back navigation */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(backRoute)}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back to Found Reports
        </Button>

        {isOwner && item.handoverStatus === 'WITH_FINDER' && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setHandoverError(null);
              setShowHandoverModal(true);
            }}
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
          >
            Confirm Handover
          </Button>
        )}
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        <Card variant="bento" className="overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
          <CardContent className="p-6 sm:p-8 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  {(() => {
                    if (item.handoverStatus === 'WITH_FINDER') {
                      return <Badge variant="warning">Still with Finder</Badge>;
                    }
                    if (item.handoverStatus === 'OVERDUE') {
                      return <Badge variant="danger">Handover Overdue</Badge>;
                    }
                    if (item.workflowMode === 'STUDENT_REPORTED_SECURITY_COLLECTION') {
                      if (item.availabilityStatus === 'AVAILABLE') {
                        return <Badge variant="success">Handed Over to Security Office</Badge>;
                      }
                      if (item.availabilityStatus === 'CLAIMED') {
                        return <Badge variant="info">Claim Submitted</Badge>;
                      }
                      if (item.availabilityStatus === 'COMPLETED') {
                        return <Badge variant="default">Completed</Badge>;
                      }
                    }
                    return (
                      <Badge variant={item.availabilityStatus === 'AVAILABLE' ? 'success' : 'warning'}>
                        {item.availabilityStatus === 'AVAILABLE'
                          ? 'In Security Custody'
                          : item.availabilityStatus === 'UNAVAILABLE'
                            ? 'Pending Handover'
                            : item.availabilityStatus === 'CLAIM_PENDING'
                              ? 'Claim Under Review'
                              : item.availabilityStatus === 'RETURNED'
                                ? 'Returned to Owner'
                                : item.availabilityStatus}
                      </Badge>
                    );
                  })()}
                  <Badge variant="brand">{item.categoryName}</Badge>
                  {isOwner && <Badge variant="info">Your Submission</Badge>}
                  {(item.activeClaimsCount ?? 0) > 0 && (
                    <Badge variant="warning">Active Claims: {item.activeClaimsCount}</Badge>
                  )}
                  {(item.reservedPoints ?? 0) > 0 && (
                    <Badge variant="warning">Reserved: +{item.reservedPoints} pts</Badge>
                  )}
                  {(item.creditedPoints ?? 0) > 0 && (
                    <Badge variant="success">Credited: +{item.creditedPoints} pts</Badge>
                  )}
                </div>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  {item.title}
                </h1>
              </div>
              <ReferenceCodeBadge type="FOUND_ITEM" id={item.id} label="Item ID" />
            </div>

            {/* Photo Gallery with Fernly framing */}
            <div className="space-y-3">
              <div className="aspect-video max-h-96 w-full rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 overflow-hidden flex items-center justify-center shadow-inner">
                {activeImage ? (
                  <img
                    src={resolveImageUrl(activeImage.publicUrl)}
                    alt={item.title}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 p-8">
                    <PackageSearch className="h-16 w-16 stroke-[1.5]" />
                    <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">No photos uploaded</p>
                  </div>
                )}
              </div>

              {item.images && item.images.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {item.images.map((img, idx) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`rounded-xl overflow-hidden border-2 transition-all ${
                        selectedImageIndex === idx
                          ? 'border-emerald-600 ring-2 ring-emerald-500/20'
                          : 'border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={resolveImageUrl(img.publicUrl)}
                        alt={`Photo ${idx + 1}`}
                        className="h-16 w-16 object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info Grid (Bento style) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 p-5 border border-slate-200/60 dark:border-slate-700/60 text-xs">
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> Discovery Location
                </span>
                <p className="mt-1 text-slate-900 dark:text-slate-100 font-medium pl-5.5">{item.locationName}</p>
                {item.specificLocation && (
                  <p className="text-slate-500 dark:text-slate-400 pl-5.5 text-[11px]">{item.specificLocation}</p>
                )}
              </div>

              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> Found Date
                </span>
                <p className="mt-1 text-slate-900 dark:text-slate-100 font-medium pl-5.5">
                  {new Date(item.foundAt).toLocaleString()}
                </p>
              </div>

              {(item.colour || item.brandModel) && (
                <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200/80 dark:border-slate-700/60">
                  {item.colour && (
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Colour</span>
                      <p className="mt-0.5 text-slate-900 dark:text-slate-100 font-medium">{item.colour}</p>
                    </div>
                  )}
                  {item.brandModel && (
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Brand / Model</span>
                      <p className="mt-0.5 text-slate-900 dark:text-slate-100 font-medium">{item.brandModel}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="sm:col-span-2 pt-3 border-t border-slate-200/80 dark:border-slate-700/60">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> Designated Security Office
                </span>
                <p className="mt-1 text-slate-900 dark:text-slate-100 font-medium pl-5.5">
                  {item.designatedSecurityOfficeName}
                </p>
                {item.handoverConfirmedAt && (
                  <p className="text-emerald-600 dark:text-emerald-400 pl-5.5 text-[11px] flex items-center gap-1 mt-1 font-medium">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified by officer on {new Date(item.handoverConfirmedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Item Description
              </h3>
              <div className="rounded-xl bg-white dark:bg-slate-800/30 border border-slate-200/80 dark:border-slate-700/60 p-4 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                {item.description}
              </div>
            </div>

            {isOwner && item.handoverStatus === 'WITH_FINDER' && (
              <div className="rounded-2xl border border-amber-200 dark:border-amber-800/50 bg-amber-50/70 dark:bg-amber-950/20 p-4 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Still with You</p>
                  <p className="mt-1 leading-relaxed">
                    Once you drop this item off at {item.designatedSecurityOfficeName}, click <strong>Confirm Handover</strong> above.
                  </p>
                </div>
              </div>
            )}

          </CardContent>
        </Card>
      </div>

      <Modal
        isOpen={showHandoverModal}
        onClose={() => !isConfirmingHandover && setShowHandoverModal(false)}
        title="Confirm Handover to Security Office"
        description="Please confirm that you have physically handed this item over to the University Security Office."
        size="md"
      >
        <div className="space-y-4">
          {handoverError && <Alert variant="danger">{handoverError}</Alert>}
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Once confirmed, <strong>{item.title}</strong> will show as <strong>Handed Over to Security Office</strong> and waiting claimants will be notified.
          </p>
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHandoverModal(false)}
              disabled={isConfirmingHandover}
            >
              Not Yet
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirmHandover}
              isLoading={isConfirmingHandover}
            >
              Confirm Handover
            </Button>
          </div>
        </div>
      </Modal>
    </PageContainer>
  );
};

export default FoundItemDetailPage;
