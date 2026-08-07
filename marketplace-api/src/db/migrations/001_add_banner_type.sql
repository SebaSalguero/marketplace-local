ALTER TABLE banners
ADD COLUMN IF NOT EXISTS type VARCHAR(20) NOT NULL DEFAULT 'index';

UPDATE banners
SET type = 'index'
WHERE type IS NULL;

ALTER TABLE banners
DROP CONSTRAINT IF EXISTS banners_type_check;

ALTER TABLE banners
ADD CONSTRAINT banners_type_check
CHECK (type IN ('index', 'seller'));
