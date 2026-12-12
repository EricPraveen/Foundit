import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  X,
  Lock,
  FileText,
  Building2,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { useWorkflowMode, type WorkflowMode } from '@/features/workflow';
import type { HandoverStatus } from '@/features/found-items/types';
import { lostReportService } from '@/features/lost-reports/services/lostReportService';
import type { LostReportResponse } from '@/features/lost-reports/types';
import {
  claimService,
  ALLOWED_EVIDENCE_TYPES,
  MAX_EVIDENCE_FILE_SIZE,
} from '../services/claimService';
import type { ClaimResponse, SubmitClaimPayload } from '../types';
import { getErrorMessage } from '@/lib/api/apiError';

export interface SubmitClaimModalProps {
  itemId?: string;
  matchId?: string;
  itemTitle: string;
  securityOfficeName?: string;
  itemWorkflowMode?: WorkflowMode;
  itemHandoverStatus?: HandoverStatus;
  initialLostReportId?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (claim: ClaimResponse) => void;
}

export const SubmitClaimModal: React.FC<SubmitClaimModalProps> = ({
  itemId,
  matchId,
  itemTitle,
  securityOfficeName,
  itemWorkflowMode,
  itemHandoverStatus,
  initialLostReportId,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { activeMode } = useWorkflowMode();
  const effectiveMode: WorkflowMode = itemWorkflowMode || activeMode;
  const isMode2Claim = effectiveMode === 'STUDENT_REPORTED_SECURITY_COLLECTION';

  const studentIdInputRef = useRef<HTMLInputElement>(null);
  const ownershipProofInputRef = useRef<HTMLInputElement>(null);
  const additionalProofInputRef = useRef<HTMLInputElement>(null);

  const [indexNumber, setIndexNumber] = useState('');
  const [ownershipDescription, setOwnershipDescription] = useState('');
  const [selectedLostReportId, setSelectedLostReportId] = useState(initialLostReportId || '');
  const [intendedCollection, setIntendedCollection] = useState(true);
  const [myActiveLostReports, setMyActiveLostReports] = useState<LostReportResponse[]>([]);
  const [studentIdCardFile, setStudentIdCardFile] = useState<File | null>(null);
  const [ownershipProofFile, setOwnershipProofFile] = useState<File | null>(null);
  const [additionalProofFile, setAdditionalProofFile] = useState<File | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSelectedLostReportId(initialLostReportId || '');
  }, [initialLostReportId]);

  useEffect(() => {
    if (!isOpen || !isMode2Claim || matchId) {
      return;
    }
    let cancelled = false;
    lostReportService
      .getMyLostReports(0, 50)
      .then((res) => {
        if (cancelled) return;
        const eligible = (res.content || []).filter(
          (r) => r.status === 'ACTIVE' && (r.workflowMode || 'SECURITY_MANAGED') === effectiveMode
        );
        setMyActiveLostReports(eligible);
      })
      .catch(() => {
        if (!cancelled) setMyActiveLostReports([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, isMode2Claim, matchId, effectiveMode]);

  const validateFile = (file: File | null, label: string): string | null => {
    if (!file) return `${label} is required`;
    if (!ALLOWED_EVIDENCE_TYPES.includes(file.type.toLowerCase())) {
      return `${label} must be JPEG, PNG, WebP, or PDF format`;
    }
    if (file.size > MAX_EVIDENCE_FILE_SIZE) {
      return `${label} must not exceed 5 MB`;
    }
    return null;
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (file: File | null) => void,
    field: string
  ) => {
    const file = e.target.files?.[0] || null;
    setter(file);
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!isMode2Claim && !indexNumber.trim()) {
      newErrors.indexNumber = 'University Index Number is required';
    }

    const trimmedDesc = ownershipDescription.trim();
    if (!trimmedDesc) {
      newErrors.ownershipDescription = 'Ownership description is required';
    } else if (trimmedDesc.length < 10) {
      newErrors.ownershipDescription = 'Please provide at least 10 characters describing why this item is yours';
    } else if (trimmedDesc.length > 2000) {
      newErrors.ownershipDescription = 'Ownership description must not exceed 2000 characters';
    }

    if (!isMode2Claim) {
      const studentIdError = validateFile(studentIdCardFile, 'Student ID Card');
      if (studentIdError) newErrors.studentIdCard = studentIdError;

      const proofError = validateFile(ownershipProofFile, 'Ownership Proof');
      if (proofError) newErrors.ownershipProof = proofError;
    } else {
      if (studentIdCardFile) {
        const err = validateFile(studentIdCardFile, 'Student ID Card');
        if (err) newErrors.studentIdCard = err;
      }
      if (ownershipProofFile) {
        const err = validateFile(ownershipProofFile, 'Ownership Proof');
        if (err) newErrors.ownershipProof = err;
      }
    }

    if (additionalProofFile) {
      if (!ALLOWED_EVIDENCE_TYPES.includes(additionalProofFile.type.toLowerCase())) {
        newErrors.additionalProof = 'Additional proof must be JPEG, PNG, WebP, or PDF format';
      } else if (additionalProofFile.size > MAX_EVIDENCE_FILE_SIZE) {
        newErrors.additionalProof = 'Additional proof must not exceed 5 MB';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setIndexNumber('');
    setOwnershipDescription('');
    setStudentIdCardFile(null);
    setOwnershipProofFile(null);
    setAdditionalProofFile(null);
    setErrors({});
    setIsSubmitting(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (!isMode2Claim && (!studentIdCardFile || !ownershipProofFile)) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const payload: SubmitClaimPayload = {
        indexNumber: indexNumber.trim() || undefined,
        ownershipDescription: ownershipDescription.trim(),
        lostReportId: selectedLostReportId || undefined,
        intendedCollection,
        studentIdCard: studentIdCardFile || undefined,
        ownershipProof: ownershipProofFile || undefined,
        additionalProof: additionalProofFile || undefined,
      };

      const claim = matchId
        ? await claimService.submitClaimForMatch(matchId, payload)
        : itemId
          ? await claimService.submitClaim(itemId, payload)
          : (() => {
              throw new Error('Missing item or match reference for claim submission.');
            })();
      onSuccess?.(claim);
      handleClose();
    } catch (err: unknown) {
      const msg = getErrorMessage(
        err,
        'Failed to submit claim. Please check your evidence files and try again.'
      );
      setErrors({ general: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Claim Found Item"
      description={
        isMode2Claim
          ? `Submit your claim for "${itemTitle}". The University Security Team verifies ownership offline at the Security Office before releasing items.`
          : `Submit your proof of ownership for "${itemTitle}". Authorized Security Officers will review your evidence.`
      }
      size="lg"
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        {/* Security & Privacy Invariant Notice */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-4 text-xs text-emerald-950 dark:text-emerald-200">
          <Lock className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-emerald-950 dark:text-emerald-100">Private Evidence Protection</p>
            <p className="mt-0.5 text-slate-600 dark:text-slate-300 leading-relaxed">
              Your Index Number and ownership evidence are kept private and are <strong>never exposed in public listings</strong>.
              {isMode2Claim
                ? ' Bring your physical Student ID card when visiting the Security Office for offline verification and collection.'
                : ' They are accessible only to authorized Security Officers reviewing this claim.'}
            </p>
          </div>
        </div>

        {isMode2Claim && itemHandoverStatus === 'WITH_FINDER' && (
          <Alert variant="warning" title="Item Currently Still with Finder">
            Submitting this claim will notify the finder to hand the item over to the University Security Office so you can verify ownership and collect it there.
          </Alert>
        )}

        {securityOfficeName && (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 text-xs text-slate-700 dark:text-slate-300">
            <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              Reviewing Office: <strong className="text-slate-900 dark:text-slate-100">{securityOfficeName}</strong>
            </span>
          </div>
        )}

        {errors.general && (
          <Alert variant="danger">
            <p className="text-xs">{errors.general}</p>
          </Alert>
        )}

        {/* Index Number */}
        <Input
          label={isMode2Claim ? 'University Index Number (Recommended)' : 'University Index Number *'}
          name="indexNumber"
          placeholder="e.g. 210001A"
          value={indexNumber}
          onChange={(e) => {
            setIndexNumber(e.target.value);
            if (errors.indexNumber) {
              setErrors((prev) => {
                const next = { ...prev };
                delete next.indexNumber;
                return next;
              });
            }
          }}
          error={errors.indexNumber}
          helperText="Your academic index number as printed on your Student ID"
          required={!isMode2Claim}
        />

        {isMode2Claim && !matchId && myActiveLostReports.length > 0 && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Link Your Lost Item Report (Optional)
            </label>
            <select
              value={selectedLostReportId}
              onChange={(e) => setSelectedLostReportId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="">No specific lost report linked</option>
              {myActiveLostReports.map((rep) => (
                <option key={rep.id} value={rep.id}>
                  {rep.title} ({new Date(rep.lostAt).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Ownership Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Ownership Description & Distinctive Details *
          </label>
          <textarea
            rows={3}
            value={ownershipDescription}
            onChange={(e) => {
              setOwnershipDescription(e.target.value);
              if (errors.ownershipDescription) {
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.ownershipDescription;
                  return next;
                });
              }
            }}
            placeholder="Explain why this item belongs to you. Mention specific marks, serial numbers, wallpaper, stickers, scratches, or unique contents that only the owner would know..."
            maxLength={2000}
            className={`w-full rounded-xl border p-3 text-xs transition-colors bg-white dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 ${
              errors.ownershipDescription
                ? 'border-rose-400 bg-rose-50/20 text-rose-900 dark:text-rose-200 focus:ring-rose-500'
                : 'border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:border-emerald-600'
            }`}
          />
          <div className="flex justify-between items-center mt-1 text-[11px]">
            {errors.ownershipDescription ? (
              <span className="text-rose-600 dark:text-rose-400 font-medium">{errors.ownershipDescription}</span>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">Minimum 10 characters</span>
            )}
            <span className="text-slate-400 font-mono">{ownershipDescription.length}/2000</span>
          </div>
        </div>

        {/* Evidence File 1: Student ID Card */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            University Student ID Card {isMode2Claim ? '(Optional)' : '*'} (Photo or PDF)
          </label>
          <div className="flex items-center gap-3">
            <input
              ref={studentIdInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => handleFileChange(e, setStudentIdCardFile, 'studentIdCard')}
              className="hidden"
              id="student-id-card-upload"
            />
            <label
              htmlFor="student-id-card-upload"
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 hover:border-emerald-500 transition-colors"
            >
              <Upload className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>{studentIdCardFile ? 'Replace ID Card' : 'Choose Student ID Card'}</span>
            </label>
            {studentIdCardFile && (
              <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <FileText className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate max-w-[180px]">{studentIdCardFile.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  ({formatFileSize(studentIdCardFile.size)})
                </span>
                <button
                  type="button"
                  onClick={() => setStudentIdCardFile(null)}
                  className="ml-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
          {errors.studentIdCard && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{errors.studentIdCard}</p>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Official university ID showing your photo, name, and index number (max 5 MB).
          </p>
        </div>

        {/* Evidence File 2: Ownership Proof */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Proof of Ownership {isMode2Claim ? '(Optional)' : '*'} (Receipt, Invoice, Box Photo, Serial Number)
          </label>
          <div className="flex items-center gap-3">
            <input
              ref={ownershipProofInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => handleFileChange(e, setOwnershipProofFile, 'ownershipProof')}
              className="hidden"
              id="ownership-proof-upload"
            />
            <label
              htmlFor="ownership-proof-upload"
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 hover:border-emerald-500 transition-colors"
            >
              <Upload className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>{ownershipProofFile ? 'Replace Proof' : 'Choose Ownership Proof'}</span>
            </label>
            {ownershipProofFile && (
              <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <FileText className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate max-w-[180px]">{ownershipProofFile.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  ({formatFileSize(ownershipProofFile.size)})
                </span>
                <button
                  type="button"
                  onClick={() => setOwnershipProofFile(null)}
                  className="ml-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
          {errors.ownershipProof && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{errors.ownershipProof}</p>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Purchase invoice, receipt, previous photo of item, or warranty document (max 5 MB).
          </p>
        </div>

        {/* Evidence File 3: Additional Supporting Proof (Optional) */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Additional Supporting Document (Optional)
          </label>
          <div className="flex items-center gap-3">
            <input
              ref={additionalProofInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => handleFileChange(e, setAdditionalProofFile, 'additionalProof')}
              className="hidden"
              id="additional-proof-upload"
            />
            <label
              htmlFor="additional-proof-upload"
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 hover:border-emerald-500 transition-colors"
            >
              <Upload className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>{additionalProofFile ? 'Replace File' : 'Choose Additional File'}</span>
            </label>
            {additionalProofFile && (
              <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <FileText className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate max-w-[180px]">{additionalProofFile.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  ({formatFileSize(additionalProofFile.size)})
                </span>
                <button
                  type="button"
                  onClick={() => setAdditionalProofFile(null)}
                  className="ml-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
          {errors.additionalProof && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{errors.additionalProof}</p>
          )}
        </div>

        {isMode2Claim && (
          <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-3 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={intendedCollection}
              onChange={(e) => setIntendedCollection(e.target.checked)}
              className="mt-0.5 accent-[var(--accent-orange)]"
            />
            <span>
              I intend to visit the University Security Office with my Student ID to verify ownership and physically collect this item, and I will confirm collection in CampusFind afterward.
            </span>
          </label>
        )}

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            Submit Ownership Claim
          </Button>
        </div>
      </form>
    </Modal>
  );
};
