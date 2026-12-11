export type ReferenceEntityType = 'CLAIM' | 'FOUND_ITEM' | 'LOST_REPORT' | 'COLLECTION';

const ENTITY_PREFIX_MAP: Record<ReferenceEntityType, string> = {
  CLAIM: 'CLM',
  FOUND_ITEM: 'FND',
  LOST_REPORT: 'LST',
  COLLECTION: 'RCP',
};

const FULL_UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SHORT_HEX_REF_REGEX = /^(?:LST-)?[0-9a-f]{4,12}$/i;

/**
 * Formats a full UUID (or fallback identifier) into a concise, human-readable
 * CampusFind reference code (e.g., `CLM-80BE79`, `LST-9BA902`, `FND-30767C`).
 */
export function formatReferenceCode(type: ReferenceEntityType, id?: string | null): string {
  if (!id || !id.trim()) return '';
  const cleaned = id.trim().replace(/-/g, '');
  const shortHex = cleaned.slice(0, 6).toUpperCase();
  return `${ENTITY_PREFIX_MAP[type]}-${shortHex}`;
}

export function isFullUuid(value?: string | null): boolean {
  return Boolean(value && FULL_UUID_REGEX.test(value.trim()));
}

/**
 * Parses officer Lost Report reference input (either a short code like `LST-9BA902`
 * / `9BA902` or a full UUID) into the API payload fields expected by the backend.
 */
export function parseLostReportInput(value?: string | null): {
  linkedLostReportId?: string;
  linkedLostReportRef?: string;
} {
  const trimmed = value?.trim();
  if (!trimmed) {
    return {};
  }

  if (isFullUuid(trimmed)) {
    return { linkedLostReportId: trimmed };
  }

  if (SHORT_HEX_REF_REGEX.test(trimmed)) {
    const normalized = trimmed.toUpperCase().startsWith('LST-')
      ? trimmed.toUpperCase()
      : `LST-${trimmed.toUpperCase()}`;
    return { linkedLostReportRef: normalized };
  }

  return { linkedLostReportId: trimmed };
}
