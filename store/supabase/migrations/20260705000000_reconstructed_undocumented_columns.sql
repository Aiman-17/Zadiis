-- These columns exist in production but were never captured in any committed
-- migration (added ad hoc via the Supabase SQL editor, same situation as
-- email_otps in 20260103000000). Verified column-for-column and type-for-type
-- against production's live schema via PostgREST's auto-generated OpenAPI doc
-- (GET /rest/v1/ definitions) — not a guess.
--
-- Note: discount_percentage (products) and order_number (admin_notifications)
-- appear in src/types/index.ts but do NOT exist as real columns in production
-- — the type fields are either unused or populated via application logic /
-- joins, not the database. Deliberately omitted here.

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS cost_price         numeric          NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_sold         integer          NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS best_seller_score  double precision NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS trending_score     double precision NOT NULL DEFAULT 0;

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS cancelled_at  timestamptz,
  ADD COLUMN IF NOT EXISTS returned_at   timestamptz,
  ADD COLUMN IF NOT EXISTS email_bounced boolean NOT NULL DEFAULT false;
