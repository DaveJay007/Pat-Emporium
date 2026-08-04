/*
# Create social_links table for admin-managed social media links

1. New Tables
- `social_links`
  - `id` (uuid, primary key, auto-generated)
  - `platform` (text, not null) — e.g. 'tiktok', 'facebook', 'instagram', 'whatsapp', 'youtube', 'twitter'
  - `label` (text, not null) — display name e.g. 'TikTok', 'Facebook Page'
  - `url` (text, not null) — full link to the social media page
  - `icon` (text, not null) — icon key used by frontend
  - `is_active` (boolean, default true) — whether the link is visible to users
  - `sort_order` (integer, default 0) — display ordering
  - `created_at` (timestamptz, default now())
2. Security
- Enable RLS on `social_links`
- Public read access (anon + authenticated) — users need to see links
- Only authenticated (admin via edge function) can insert/update/delete
*/

CREATE TABLE IF NOT EXISTS social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL,
  label text NOT NULL,
  url text NOT NULL,
  icon text NOT NULL DEFAULT 'link',
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_social_links" ON social_links;
CREATE POLICY "anon_read_social_links"
ON social_links FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "auth_insert_social_links" ON social_links;
CREATE POLICY "auth_insert_social_links"
ON social_links FOR INSERT
TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_social_links" ON social_links;
CREATE POLICY "auth_update_social_links"
ON social_links FOR UPDATE
TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_social_links" ON social_links;
CREATE POLICY "auth_delete_social_links"
ON social_links FOR DELETE
TO authenticated
USING (true);

CREATE INDEX IF NOT EXISTS idx_social_links_sort ON social_links(sort_order);
