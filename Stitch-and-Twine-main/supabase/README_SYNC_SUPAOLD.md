# Sync supaOld → new schema (Track A / Track B)

These migrations align the **supaOld** project’s `public` schema with the newer dump (`newdb1.sql`). Run them **only on the database you intend to upgrade** (supaOld), after a backup.

## Step 0 — Backup (required)

1. Open the **supaOld** project in [Supabase Dashboard](https://supabase.com/dashboard).
2. **Database** → **Backups** (or use **Settings** → download if your plan supports it).
3. Alternatively use `pg_dump` against the project connection string and store the dump securely.

Do not skip this step before running Track A or Track B.

## Step 1 — Track A (additive, safe)

In **SQL Editor**, paste and run:

[`supabase/migrations/20260518120000_sync_supaold_track_a.sql`](migrations/20260518120000_sync_supaold_track_a.sql)

## Step 2 — Verify

Run the queries in:

[`supabase/migrations/20260518120100_verify_sync_supaold.sql`](migrations/20260518120100_verify_sync_supaold.sql)

## Step 3 — Track B (optional; order status enum)

Only when your deployed app expects statuses: `confirmed`, `delivered` (not `processing`, `completed`).

Run:

[`supabase/migrations/20260518120200_sync_supaold_track_b.sql`](migrations/20260518120200_sync_supaold_track_b.sql)

If `ADD CONSTRAINT` fails, inspect `SELECT DISTINCT status FROM public.orders;` and fix stray values, then re-run the constraint section.

## Do not run from the new dump

Avoid wholesale `DROP EXTENSION pg_net` or replacing the entire schema with `newdb1.sql` on a live project.
