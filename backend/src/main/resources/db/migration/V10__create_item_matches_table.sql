-- V10: Rule-Based Potential Matches between Lost Reports and Available Found Items

CREATE TABLE IF NOT EXISTS item_matches (
    id UUID PRIMARY KEY,
    lost_report_id UUID NOT NULL REFERENCES lost_reports(id) ON DELETE CASCADE,
    found_item_id UUID NOT NULL REFERENCES found_items(id) ON DELETE CASCADE,
    match_score INT NOT NULL,
    relevance_level VARCHAR(20) NOT NULL,
    match_reasons TEXT NOT NULL,
    notified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_item_matches_lost_found UNIQUE (lost_report_id, found_item_id),
    CONSTRAINT chk_item_match_relevance CHECK (relevance_level IN ('HIGH', 'MEDIUM', 'LOW'))
);

CREATE INDEX IF NOT EXISTS idx_item_matches_lost_report_id ON item_matches(lost_report_id);
CREATE INDEX IF NOT EXISTS idx_item_matches_found_item_id ON item_matches(found_item_id);
CREATE INDEX IF NOT EXISTS idx_item_matches_score ON item_matches(match_score);
CREATE INDEX IF NOT EXISTS idx_lost_reports_status_category ON lost_reports(status, category_id);
CREATE INDEX IF NOT EXISTS idx_found_items_avail_handover_cat ON found_items(availability_status, handover_status, category_id);
