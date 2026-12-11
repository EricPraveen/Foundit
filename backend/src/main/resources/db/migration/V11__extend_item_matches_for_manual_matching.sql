-- V11: Extend item_matches for manual matching lifecycle and handover verification tracking

ALTER TABLE item_matches
    ADD COLUMN IF NOT EXISTS match_source VARCHAR(20) NOT NULL DEFAULT 'RULE_BASED';

ALTER TABLE item_matches
    ADD COLUMN IF NOT EXISTS match_status VARCHAR(30) NOT NULL DEFAULT 'READY_FOR_OWNER_REVIEW';

ALTER TABLE item_matches
    ADD COLUMN IF NOT EXISTS created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE item_matches
    ADD COLUMN IF NOT EXISTS verified_by_handover_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE item_matches
    ADD CONSTRAINT chk_item_match_source CHECK (match_source IN ('MANUAL', 'RULE_BASED', 'AI'));

ALTER TABLE item_matches
    ADD CONSTRAINT chk_item_match_status CHECK (match_status IN (
        'AWAITING_HANDOVER',
        'READY_FOR_OWNER_REVIEW',
        'CLAIM_SUBMITTED',
        'CLAIM_APPROVED',
        'CLAIM_REJECTED',
        'COMPLETED',
        'CANCELLED'
    ));

CREATE INDEX IF NOT EXISTS idx_item_matches_created_by_status
    ON item_matches(created_by_user_id, match_status);

CREATE INDEX IF NOT EXISTS idx_item_matches_found_status
    ON item_matches(found_item_id, match_status);
