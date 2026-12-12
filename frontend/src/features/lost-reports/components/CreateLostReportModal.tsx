import React, { useState, useRef } from 'react';
import {
  Upload,
  X,
  Building2,
  Sparkles,
  Lock,
  Image as ImageIcon,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { useCategories } from '@/features/categories';
import { useLocations } from '@/features/locations';
import { useSecurityOffice } from '@/features/found-items/hooks/useSecurityOffice';
import {
  lostReportService,
  ALLOWED_LOST_REPORT_IMAGE_TYPES,
  MAX_LOST_REPORT_IMAGE_SIZE,
  MAX_IMAGES_PER_LOST_REPORT,
} from '../services/lostReportService';
import type { CreateLostReportRequest, LostReportResponse } from '../types';
import { getErrorMessage } from '@/lib/api/apiError';

export interface CreateLostReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (report: LostReportResponse) => void;
  embedded?: boolean;
}

interface FormState {
  title: string;
  description: string;
  distinctiveFeatures: string;
  colour: string;
  brandModel: string;
  serialNumber: string;
  categoryId: string;
  locationId: string;
  specificLocation: string;
  lostAt: string;
}

interface FormErrors {
  title?: string;
  description?: string;
  distinctiveFeatures?: string;
  colour?: string;
  brandModel?: string;
  serialNumber?: string;
  categoryId?: string;
  locationId?: string;
  specificLocation?: string;
  lostAt?: string;
  images?: string;
  general?: string;
}

export const CreateLostReportModal: React.FC<CreateLostReportModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  embedded = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { categories, isLoading: loadingCategories } = useCategories();
  const { locations, isLoading: loadingLocations } = useLocations();
  const { office, isLoading: loadingOffice } = useSecurityOffice();

  // Format local current datetime for input
  const getNowLocalString = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  const initialFormState: FormState = {
    title: '',
    description: '',
    distinctiveFeatures: '',
    colour: '',
    brandModel: '',
    serialNumber: '',
    categoryId: '',
    locationId: '',
    specificLocation: '',
    lostAt: getNowLocalString(),
  };

  const [formData, setFormData] = useState<FormState>(initialFormState);
  const [showOptionalSerial, setShowOptionalSerial] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleInputChange = (field: keyof FormState, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setErrors((prev) => ({ ...prev, images: undefined }));

    const validNewFiles: File[] = [];
    const newPreviews: string[] = [];
    let fileError: string | null = null;

    for (const file of files) {
      if (selectedFiles.length + validNewFiles.length >= MAX_IMAGES_PER_LOST_REPORT) {
        fileError = `You can attach at most ${MAX_IMAGES_PER_LOST_REPORT} photos.`;
        break;
      }

      if (!ALLOWED_LOST_REPORT_IMAGE_TYPES.includes(file.type.toLowerCase())) {
        fileError = `File "${file.name}" is not supported. Allowed formats: JPEG, PNG, WebP.`;
        continue;
      }

      if (file.size > MAX_LOST_REPORT_IMAGE_SIZE) {
        fileError = `File "${file.name}" exceeds the 5 MB limit.`;
        continue;
      }

      validNewFiles.push(file);
      const objUrl = typeof window !== 'undefined' && window.URL?.createObjectURL ? window.URL.createObjectURL(file) : '';
      newPreviews.push(objUrl);
    }

    if (fileError) {
      setErrors((prev) => ({ ...prev, images: fileError! }));
    }

    if (validNewFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...validNewFiles]);
      setPreviewUrls((prev) => [...prev, ...newPreviews]);
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeSelectedFile = (index: number) => {
    if (typeof window !== 'undefined' && window.URL?.revokeObjectURL) {
      window.URL.revokeObjectURL(previewUrls[index]);
    }
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    const trimmedTitle = formData.title.trim();
    if (!trimmedTitle) {
      newErrors.title = 'Title is required';
    } else if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      newErrors.title = 'Title must be between 3 and 120 characters';
    }

    const trimmedDesc = formData.description.trim();
    if (!trimmedDesc) {
      newErrors.description = 'Description is required';
    } else if (trimmedDesc.length < 5 || trimmedDesc.length > 2000) {
      newErrors.description = 'Description must be between 5 and 2000 characters';
    }

    if (formData.distinctiveFeatures && formData.distinctiveFeatures.trim().length > 1000) {
      newErrors.distinctiveFeatures = 'Distinctive features must not exceed 1000 characters';
    }

    if (!formData.categoryId) {
      newErrors.categoryId = 'Please select a category';
    }

    if (!formData.locationId) {
      newErrors.locationId = 'Please select a campus location where item was lost';
    }

    if (formData.specificLocation && formData.specificLocation.length > 255) {
      newErrors.specificLocation = 'Specific location must not exceed 255 characters';
    }

    if (!formData.lostAt) {
      newErrors.lostAt = 'Date and time when lost is required';
    } else {
      const lostDate = new Date(formData.lostAt);
      if (isNaN(lostDate.getTime())) {
        newErrors.lostAt = 'Please enter a valid date and time';
      } else if (lostDate.getTime() > Date.now() + 60000) {
        newErrors.lostAt = 'Date when lost cannot be in the future';
      }
    }

    if (!office && !loadingOffice) {
      newErrors.general = 'Designated security office is unavailable. Please try again later.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setFormData(initialFormState);
    previewUrls.forEach((url) => {
      if (typeof window !== 'undefined' && window.URL?.revokeObjectURL) {
        window.URL.revokeObjectURL(url);
      }
    });
    setSelectedFiles([]);
    setPreviewUrls([]);
    setErrors({});
    setIsSubmitting(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !office) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const payload: CreateLostReportRequest = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        distinctiveFeatures: formData.distinctiveFeatures.trim() || undefined,
        colour: formData.colour.trim() || undefined,
        brandModel: formData.brandModel.trim() || undefined,
        serialNumber: formData.serialNumber.trim() || undefined,
        categoryId: formData.categoryId,
        locationId: formData.locationId,
        specificLocation: formData.specificLocation.trim() || undefined,
        lostAt: new Date(formData.lostAt).toISOString(),
        designatedSecurityOfficeId: office.id,
      };

      const createdReport = await lostReportService.createLostReport(payload);

      // Upload photos if any
      if (selectedFiles.length > 0) {
        for (const file of selectedFiles) {
          try {
            await lostReportService.uploadImage(createdReport.id, file);
          } catch (uploadErr) {
            console.error('Failed to attach photo to lost report:', uploadErr);
          }
        }
      }

      onSuccess?.(createdReport);
      handleClose();
    } catch (err) {
      setErrors({
        general: getErrorMessage(err, 'Failed to submit lost report. Please check the form and try again.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalTitle = 'Report a Lost Item';
  const modalDescription =
    'Create a private lost report. Authorized Security Officers cross-reference reported items when found items are handed over.';

  const formContent = (
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        {/* Privacy Invariant Banner */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-4 text-xs text-emerald-950 dark:text-emerald-200">
          <Lock className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-emerald-950 dark:text-emerald-100">Private & Confidential</p>
            <p className="mt-0.5 text-slate-600 dark:text-slate-300 leading-relaxed">
              Your lost report is visible <strong>only to you and verified Security Officers</strong>.
              It is never shown in public listings or search results.
            </p>
          </div>
        </div>

        {errors.general && (
          <Alert variant="danger">
            <p className="text-xs">{errors.general}</p>
          </Alert>
        )}

        {/* Title */}
        <Input
          label="Item Title *"
          name="title"
          placeholder="e.g. Blue Dell XPS 15 Laptop in black sleeve"
          value={formData.title}
          onChange={(e) => handleInputChange('title', e.target.value)}
          error={errors.title}
          helperText="3 to 120 characters"
          maxLength={120}
          required
        />

        {/* Category & Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="lost-report-category" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Category *
            </label>
            <select
              id="lost-report-category"
              aria-label="Category *"
              value={formData.categoryId}
              onChange={(e) => handleInputChange('categoryId', e.target.value)}
              disabled={loadingCategories}
              className={`w-full rounded-xl border px-3 py-2.5 text-xs transition-colors bg-white dark:bg-slate-800 ${
                errors.categoryId
                  ? 'border-rose-400 bg-rose-50/20 text-rose-900 focus:ring-rose-500'
                  : 'border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            >
              <option value="">
                {loadingCategories ? 'Loading categories...' : 'Select a category'}
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 font-medium">{errors.categoryId}</p>
            )}
          </div>

          <div>
            <label htmlFor="lost-report-location" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Campus Location (where lost) *
            </label>
            <select
              id="lost-report-location"
              aria-label="Campus Location (where lost) *"
              value={formData.locationId}
              onChange={(e) => handleInputChange('locationId', e.target.value)}
              disabled={loadingLocations}
              className={`w-full rounded-xl border px-3 py-2.5 text-xs transition-colors bg-white dark:bg-slate-800 ${
                errors.locationId
                  ? 'border-rose-400 bg-rose-50/20 text-rose-900 focus:ring-rose-500'
                  : 'border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            >
              <option value="">
                {loadingLocations ? 'Loading locations...' : 'Select campus location'}
              </option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
            {errors.locationId && (
              <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 font-medium">{errors.locationId}</p>
            )}
          </div>
        </div>

        {/* Specific Location & Approximate Lost Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Specific Location (Optional)"
            name="specificLocation"
            placeholder="e.g. 2nd floor silent study room, table 4"
            value={formData.specificLocation}
            onChange={(e) => handleInputChange('specificLocation', e.target.value)}
            error={errors.specificLocation}
            helperText="Desk, room, bench, or landmark"
            maxLength={255}
          />

          <div>
            <label htmlFor="lost-report-lost-at" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Estimated Time Lost *
            </label>
            <input
              id="lost-report-lost-at"
              aria-label="Estimated Time Lost *"
              type="datetime-local"
              value={formData.lostAt}
              onChange={(e) => handleInputChange('lostAt', e.target.value)}
              className={`w-full rounded-xl border px-3 py-2.5 text-xs transition-colors bg-white dark:bg-slate-800 ${
                errors.lostAt
                  ? 'border-rose-400 bg-rose-50/20 text-rose-900 focus:ring-rose-500'
                  : 'border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            />
            {errors.lostAt ? (
              <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 font-medium">{errors.lostAt}</p>
            ) : (
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Must be past or present</p>
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            General Description *
          </label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Describe what the item looks like, brand, color, case, or condition..."
            maxLength={2000}
            className={`w-full rounded-xl border p-3 text-xs transition-colors bg-white dark:bg-slate-800 ${
              errors.description
                ? 'border-rose-400 bg-rose-50/20 text-rose-900 focus:ring-rose-500'
                : 'border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20'
            }`}
          />
          <div className="flex justify-between items-center mt-1 text-[11px]">
            {errors.description ? (
              <span className="text-rose-600 dark:text-rose-400 font-medium">{errors.description}</span>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">5 to 2000 characters</span>
            )}
            <span className="text-slate-400 font-mono">{formData.description.length}/2000</span>
          </div>
        </div>

        {/* Optional Colour, Brand/Model, and Category-Relevant Private Serial Number */}
        {(() => {
          const selectedCategory = categories.find((c) => c.id === formData.categoryId);
          const categorySupportsSerial = Boolean(
            selectedCategory &&
              /electronic|device|gadget|laptop|phone|watch|camera|calculator|identity|card|document/i.test(
                selectedCategory.name
              )
          );
          const showSerialField =
            categorySupportsSerial || showOptionalSerial || Boolean(formData.serialNumber.trim());

          return (
            <div className="space-y-2">
              <div className={`grid grid-cols-1 gap-4 ${showSerialField ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                <Input
                  label="Colour (Optional)"
                  name="colour"
                  placeholder="e.g. Black, Silver"
                  value={formData.colour}
                  onChange={(e) => handleInputChange('colour', e.target.value)}
                  maxLength={80}
                />
                <Input
                  label="Brand / Model (Optional)"
                  name="brandModel"
                  placeholder="e.g. Dell XPS 15"
                  value={formData.brandModel}
                  onChange={(e) => handleInputChange('brandModel', e.target.value)}
                  maxLength={120}
                />
                {showSerialField && (
                  <Input
                    label="Serial Number (Optional, Private)"
                    name="serialNumber"
                    placeholder="Optional — kept confidential"
                    value={formData.serialNumber}
                    onChange={(e) => handleInputChange('serialNumber', e.target.value)}
                    helperText="Optional & never shown publicly"
                    maxLength={120}
                  />
                )}
              </div>
              {!showSerialField && (
                <button
                  type="button"
                  onClick={() => setShowOptionalSerial(true)}
                  className="text-xs font-medium text-[var(--accent-text)] hover:underline"
                >
                  + Add Serial Number (Optional)
                </button>
              )}
            </div>
          );
        })()}

        {/* Distinctive Features */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Distinctive Features / Confidential Proof (Optional)
          </label>
          <textarea
            rows={2}
            value={formData.distinctiveFeatures}
            onChange={(e) => handleInputChange('distinctiveFeatures', e.target.value)}
            placeholder="e.g. Scratch near apple logo, sticker of GitHub on bottom, unique keychain with initials..."
            maxLength={1000}
            className={`w-full rounded-xl border p-3 text-xs transition-colors bg-white dark:bg-slate-800 ${
              errors.distinctiveFeatures
                ? 'border-rose-400 bg-rose-50/20 text-rose-900 focus:ring-rose-500'
                : 'border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20'
            }`}
          />
          <div className="flex justify-between items-center mt-1 text-[11px]">
            {errors.distinctiveFeatures ? (
              <span className="text-rose-600 dark:text-rose-400 font-medium">{errors.distinctiveFeatures}</span>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">Details only the owner would know (max 1000 characters)</span>
            )}
            <span className="text-slate-400 font-mono">{formData.distinctiveFeatures.length}/1000</span>
          </div>
        </div>

        {/* Security Office Binding */}
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 text-xs">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
            <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>Assigned Security Office</span>
          </div>
          <p className="mt-1 text-slate-900 dark:text-slate-100 font-semibold pl-6">
            {office ? office.name : loadingOffice ? 'Locating central security desk...' : 'Security Office'}
          </p>
          {office?.contactPhone && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-6 mt-0.5">
              Contact: {office.contactPhone}
            </p>
          )}
        </div>

        {/* Photo Upload Section */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <ImageIcon className="h-3.5 w-3.5 text-slate-400" />
              Attach Photos (Optional)
            </label>
            <span className="text-[11px] text-slate-400 font-mono">
              {selectedFiles.length}/{MAX_IMAGES_PER_LOST_REPORT} photos
            </span>
          </div>

          {/* Previews */}
          {previewUrls.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 mb-3">
              {previewUrls.map((url, index) => (
                <div
                  key={url}
                  className="relative group aspect-square rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-100 dark:bg-slate-800"
                >
                  <img src={url} alt={`Preview ${index + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeSelectedFile(index)}
                    className="absolute top-1.5 right-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-black transition-colors"
                    title="Remove photo"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {selectedFiles.length < MAX_IMAGES_PER_LOST_REPORT && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFilesSelected}
                className="hidden"
                id="lost-report-photos"
              />
              <label
                htmlFor="lost-report-photos"
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 p-5 text-center transition-colors hover:border-emerald-600 dark:hover:border-emerald-400"
              >
                <Upload className="h-6 w-6 text-slate-400 dark:text-slate-500 mb-1" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Click to select photos
                </span>
                <span className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                  JPEG, PNG, or WebP up to 5 MB each (max {MAX_IMAGES_PER_LOST_REPORT})
                </span>
              </label>
            </div>
          )}

          {errors.images && (
            <p className="mt-1.5 text-[11px] text-rose-600 dark:text-rose-400 font-medium">{errors.images}</p>
          )}
        </div>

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
            disabled={isSubmitting || loadingOffice}
          >
            Submit Private Report
          </Button>
        </div>
      </form>
  );

  if (embedded) {
    if (!isOpen) return null;
    return (
      <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-sm">
        <div className="mb-6 pb-4 border-b border-[var(--border-subtle)]">
          <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {modalTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
            {modalDescription}
          </p>
        </div>
        {formContent}
      </div>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={modalTitle}
      description={modalDescription}
      size="lg"
    >
      {formContent}
    </Modal>
  );
};
