-- Launch prices for the five previously unpriced published products (PKR minor units).
-- Keep staff draft edits private, including any distinct pending price.
UPDATE catalogue_products
SET published_json = json_set(published_json, '$.priceMinor', 100000),
    draft_json = CASE WHEN json_extract(draft_json, '$.priceMinor') IS NULL
                      THEN json_set(draft_json, '$.priceMinor', 100000) ELSE draft_json END,
    updated_at = unixepoch()
WHERE status = 'published' AND published_json IS NOT NULL
  AND json_extract(published_json, '$.priceMinor') IS NULL
  AND sku IN ('CR-MOL-3012', 'CR-MOL-2045', 'CR-CEL-3091', 'CR-PRE-5510', 'CR-REG-1180');

-- The cart bills from commerce_products; use exactly the published prices.
INSERT INTO commerce_products (sku, title, price_minor, enabled, updated_at)
SELECT sku, json_extract(published_json, '$.title'), json_extract(published_json, '$.priceMinor'), 1, unixepoch()
FROM catalogue_products
WHERE status = 'published' AND json_type(published_json, '$.priceMinor') = 'integer'
  AND sku IN ('CERA-WELL-01','CERA-WELL-02','CERA-WELL-03','CR-MOL-1021','CR-MOL-3012',
              'CR-MOL-2045','CR-CEL-3091','CR-PRE-5510','CR-REG-1180')
ON CONFLICT(sku) DO UPDATE SET price_minor = excluded.price_minor, enabled = 1, updated_at = unixepoch();
