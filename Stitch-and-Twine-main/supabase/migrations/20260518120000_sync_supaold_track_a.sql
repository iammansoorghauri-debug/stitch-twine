-- =============================================================================
-- Track A: additive changes only (no orders.status constraint change)
-- Target: supaOld public schema → align with new Supabase dump (newdb1.sql)
-- =============================================================================

BEGIN;

-- 1) Settings: payment methods JSON (app expects this in newer code)
ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS payment_methods jsonb NOT NULL DEFAULT '[]'::jsonb;

-- 2) Orders: optional confirmation timestamp
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS confirmed_at timestamptz;

-- 3) Sales module (new table — empty on first deploy)
CREATE TABLE IF NOT EXISTS public.sales (
  id text NOT NULL DEFAULT (gen_random_uuid())::text,
  category_id text NOT NULL,
  discount_percent integer NOT NULL,
  is_active boolean DEFAULT false,
  start_date timestamptz,
  end_date timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT sales_pkey PRIMARY KEY (id),
  CONSTRAINT sales_discount_percent_check
    CHECK (discount_percent >= 10 AND discount_percent <= 70)
);

-- FK: category rows are keyed by text id in both dumps
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'sales_category_id_fkey'
  ) THEN
    ALTER TABLE public.sales
      ADD CONSTRAINT sales_category_id_fkey
      FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;
  END IF;
END $$;

ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;

-- RLS policies (idempotent)
DROP POLICY IF EXISTS "Public read active sales" ON public.sales;
CREATE POLICY "Public read active sales"
  ON public.sales FOR SELECT TO public
  USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage sales" ON public.sales;
CREATE POLICY "Admins can manage sales"
  ON public.sales FOR ALL TO public
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- Trigger (function already exists on supaOld: update_updated_at_column)
DROP TRIGGER IF EXISTS update_sales_updated_at ON public.sales;
CREATE TRIGGER update_sales_updated_at
  BEFORE UPDATE ON public.sales
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Grants aligned with new project (adjust if you lock down anon)
GRANT SELECT ON TABLE public.sales TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.sales TO authenticated;
GRANT ALL ON TABLE public.sales TO service_role;

COMMIT;
