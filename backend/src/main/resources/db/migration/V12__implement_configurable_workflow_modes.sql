-- V12: Configurable Lost & Found Workflow Modes (Mode 1 Security-Managed & Mode 2 Student-Reported, Security-Office Collection)

-- 1. Seed default active workflow mode in system_settings (Mode 1 by default to preserve existing behavior)
INSERT INTO system_settings (setting_key, setting_value, description)
VALUES (
    'workflow.active_mode',
    'SECURITY_MANAGED',
    'Active Lost & Found operating mode (SECURITY_MANAGED or STUDENT_REPORTED_SECURITY_COLLECTION)'
)
ON CONFLICT (setting_key) DO NOTHING;

-- 2. Create immutable workflow_mode_history table for administrative auditability
CREATE TABLE IF NOT EXISTS workflow_mode_history (
    id UUID PRIMARY KEY,
    previous_mode VARCHAR(50),
    new_mode VARCHAR(50) NOT NULL,
    changed_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    reason TEXT,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_workflow_history_prev CHECK (previous_mode IS NULL OR previous_mode IN ('SECURITY_MANAGED', 'STUDENT_REPORTED_SECURITY_COLLECTION')),
    CONSTRAINT chk_workflow_history_new CHECK (new_mode IN ('SECURITY_MANAGED', 'STUDENT_REPORTED_SECURITY_COLLECTION'))
);

CREATE INDEX IF NOT EXISTS idx_workflow_mode_history_changed_at ON workflow_mode_history(changed_at DESC);

-- 3. Snapshot workflow_mode and item attributes on lost_reports
ALTER TABLE lost_reports
    ADD COLUMN IF NOT EXISTS workflow_mode VARCHAR(50) NOT NULL DEFAULT 'SECURITY_MANAGED',
    ADD COLUMN IF NOT EXISTS colour VARCHAR(80),
    ADD COLUMN IF NOT EXISTS brand_model VARCHAR(120),
    ADD COLUMN IF NOT EXISTS serial_number VARCHAR(120);

CREATE INDEX IF NOT EXISTS idx_lost_reports_workflow_mode ON lost_reports(workflow_mode);

-- 4. Snapshot workflow_mode and Mode 2 handover/overdue fields on found_items
ALTER TABLE found_items
    ADD COLUMN IF NOT EXISTS workflow_mode VARCHAR(50) NOT NULL DEFAULT 'SECURITY_MANAGED',
    ADD COLUMN IF NOT EXISTS colour VARCHAR(80),
    ADD COLUMN IF NOT EXISTS brand_model VARCHAR(120),
    ADD COLUMN IF NOT EXISTS self_confirmed_handover_at TIMESTAMP WITH TIME ZONE,
    ADD COLUMN IF NOT EXISTS overdue_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_found_items_workflow_mode ON found_items(workflow_mode);
CREATE INDEX IF NOT EXISTS idx_found_items_mode_statuses ON found_items(workflow_mode, handover_status, availability_status);

-- 5. Snapshot workflow_mode and Mode 2 collection/lost-report fields on claims
ALTER TABLE claims
    ADD COLUMN IF NOT EXISTS workflow_mode VARCHAR(50) NOT NULL DEFAULT 'SECURITY_MANAGED',
    ADD COLUMN IF NOT EXISTS lost_report_id UUID REFERENCES lost_reports(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS claimant_collected_at TIMESTAMP WITH TIME ZONE,
    ADD COLUMN IF NOT EXISTS intended_collection BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE claims DROP CONSTRAINT IF EXISTS chk_claim_status;
ALTER TABLE claims ADD CONSTRAINT chk_claim_status
    CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'COMPLETED', 'NOT_FULFILLED'));

CREATE INDEX IF NOT EXISTS idx_claims_workflow_mode ON claims(workflow_mode);
CREATE INDEX IF NOT EXISTS idx_claims_lost_report_id ON claims(lost_report_id);

-- 6. Snapshot workflow_mode on item_matches
ALTER TABLE item_matches
    ADD COLUMN IF NOT EXISTS workflow_mode VARCHAR(50) NOT NULL DEFAULT 'SECURITY_MANAGED';

CREATE INDEX IF NOT EXISTS idx_item_matches_workflow_mode ON item_matches(workflow_mode);

-- 7. Support two-stage reputation ledger (RESERVED -> CREDITED)
ALTER TABLE reputation_transactions
    ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'CREDITED',
    ADD COLUMN IF NOT EXISTS credited_at TIMESTAMP WITH TIME ZONE;

UPDATE reputation_transactions
SET credited_at = created_at
WHERE status = 'CREDITED' AND credited_at IS NULL;

ALTER TABLE reputation_transactions DROP CONSTRAINT IF EXISTS chk_reputation_tx_status;
ALTER TABLE reputation_transactions ADD CONSTRAINT chk_reputation_tx_status
    CHECK (status IN ('RESERVED', 'CREDITED', 'CANCELLED'));

CREATE INDEX IF NOT EXISTS idx_reputation_tx_user_status ON reputation_transactions(user_id, status);

-- 8. Allow Mode 2 owner-confirmed collection records without an officer actor
ALTER TABLE item_collection_logs
    ALTER COLUMN officer_id DROP NOT NULL;

ALTER TABLE item_collection_logs
    ADD COLUMN IF NOT EXISTS claimant_confirmed BOOLEAN NOT NULL DEFAULT FALSE;
