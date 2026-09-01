-- =============================================================================
-- Track B: order status enum alignment (run AFTER app expects new statuses)
-- Maps: processing → confirmed, completed → delivered
-- =============================================================================

BEGIN;

UPDATE public.orders SET status = 'confirmed' WHERE status = 'processing';
UPDATE public.orders SET status = 'delivered'  WHERE status = 'completed';

ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_status_check
  CHECK (
    status = ANY (
      ARRAY['pending','confirmed','shipped','delivered','cancelled']::text[]
    )
  );

COMMIT;
