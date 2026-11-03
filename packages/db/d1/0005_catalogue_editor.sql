-- Editorial copy for the research catalogue.
--
-- Draft and published snapshots are separate on purpose: saving an edit must not
-- take a live product offline, and publishing is an explicit action. The public
-- catalogue reads `published_json`; the staff editor reads `draft_json`.
--
-- Price and checkout eligibility stay in `commerce_products`, which the cart and
-- order tables reference. Publishing copies the price there and keeps `enabled`
-- at 0 until checkout is approved.
CREATE TABLE IF NOT EXISTS catalogue_products (
    sku TEXT PRIMARY KEY,
    draft_json TEXT NOT NULL,
    published_json TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
    published_at INTEGER,
    updated_by TEXT
);

CREATE INDEX IF NOT EXISTS idx_catalogue_products_status
    ON catalogue_products (status, display_order);
