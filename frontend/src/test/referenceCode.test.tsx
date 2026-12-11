import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { formatReferenceCode, parseLostReportInput } from '@/lib/utils/referenceCode';
import { ReferenceCodeBadge } from '@/components/ui/ReferenceCodeBadge';

describe('referenceCode utilities', () => {
  it('formats UUIDs into short readable CampusFind reference codes', () => {
    expect(formatReferenceCode('CLAIM', '80be79c4-67ce-4854-a0ae-ad4e909ef937')).toBe('CLM-80BE79');
    expect(formatReferenceCode('LOST_REPORT', '9ba902e0-f98b-48ba-9c93-e3318aa2')).toBe('LST-9BA902');
    expect(formatReferenceCode('FOUND_ITEM', '30767c86-a9a8-40c8-b1ad-ed1234567890')).toBe('FND-30767C');
    expect(formatReferenceCode('COLLECTION', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890')).toBe('RCP-A1B2C3');
    expect(formatReferenceCode('CLAIM', '')).toBe('');
    expect(formatReferenceCode('CLAIM', null)).toBe('');
  });

  it('parses full UUID vs short Lost Report reference inputs accurately', () => {
    expect(parseLostReportInput('')).toEqual({});
    expect(parseLostReportInput('   ')).toEqual({});
    expect(parseLostReportInput('9ba902e0-f98b-48ba-9c93-e3318aa20001')).toEqual({
      linkedLostReportId: '9ba902e0-f98b-48ba-9c93-e3318aa20001',
    });
    expect(parseLostReportInput('LST-9ba902')).toEqual({
      linkedLostReportRef: 'LST-9BA902',
    });
    expect(parseLostReportInput('9ba902')).toEqual({
      linkedLostReportRef: 'LST-9BA902',
    });
  });
});

describe('ReferenceCodeBadge', () => {
  const writeText = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(navigator, {
      clipboard: { writeText },
    });
  });

  it('renders readable short code with copy button', async () => {
    render(
      <ReferenceCodeBadge
        type="CLAIM"
        id="80be79c4-67ce-4854-a0ae-ad4e909ef937"
        label="Claim ID"
      />
    );

    expect(screen.getByText('Claim ID:')).toBeInTheDocument();
    expect(screen.getByText('CLM-80BE79')).toBeInTheDocument();
    expect(screen.queryByText('80be79c4-67ce-4854-a0ae-ad4e909ef937')).not.toBeInTheDocument();

    const copyBtn = screen.getByRole('button', { name: /Copy reference CLM-80BE79/i });
    fireEvent.click(copyBtn);

    expect(writeText).toHaveBeenCalledWith('CLM-80BE79');
    expect(await screen.findByText('Copied')).toBeInTheDocument();
  });
});
