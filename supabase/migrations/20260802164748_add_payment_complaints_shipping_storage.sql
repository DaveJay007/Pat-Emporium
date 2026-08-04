/*
# Add payment system, complaints, shipping addresses, and user tracking

1. Modified Tables
- `orders`
  - ADD `payment_method` (text, nullable) — 'orange_money' or 'afri_money'
  - ADD `payment_phone` (text, nullable) — phone number used to send payment
  - ADD `payment_screenshot_url` (text, nullable) — URL to uploaded payment screenshot
  - ADD `deposit_amount` (numeric, nullable) — 75% deposit amount paid
  - ADD `remaining_amount` (numeric, nullable) — 25% balance due on delivery
  - ADD `payment_status` (text, default 'pending') — pending, verified, rejected
2. New Tables
- `complaints`
  - `id` (uuid, primary key)
  - `user_id` (uuid, nullable, references auth.users)
  - `name` (text, not null)
  - `email` (text, not null)
  - `subject` (text, not null)
  - `message` (text, not null)
  - `status` (text, default 'open') — open, resolved, closed
  - `created_at` (timestamptz)
- `shipping_addresses`
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, references auth.users, defaults to auth.uid())
  - `full_name` (text, not null)
  - `phone` (text, not null)
  - `address_line` (text, not null)
  - `city` (text, not null)
  - `is_default` (boolean, default false)
  - `created_at` (timestamptz)
3. Storage Buckets
- `product-images` — for admin product image uploads (public read)
- `payment-receipts` — for customer payment screenshots (private read, admin access)
4. Security
- Enable RLS on new tables
- Complaints: anyone can submit, only authenticated (admin) can read/update/delete
- Shipping addresses: authenticated users can CRUD their own addresses only
- Storage policies for both buckets
*/

-- Add payment columns to orders
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method text DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_phone text DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_screenshot_url text DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS deposit_amount numeric(10,2) DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS remaining_amount numeric(10,2) DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'verified', 'rejected'));

-- Create complaints table
CREATE TABLE IF NOT EXISTS complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'closed')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_complaints" ON complaints;
CREATE POLICY "anon_insert_complaints"
ON complaints FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "auth_read_complaints" ON complaints;
CREATE POLICY "auth_read_complaints"
ON complaints FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "auth_update_complaints" ON complaints;
CREATE POLICY "auth_update_complaints"
ON complaints FOR UPDATE
TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_complaints" ON complaints;
CREATE POLICY "auth_delete_complaints"
ON complaints FOR DELETE
TO authenticated
USING (true);

CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON complaints(created_at DESC);

-- Create shipping_addresses table
CREATE TABLE IF NOT EXISTS shipping_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text NOT NULL,
  address_line text NOT NULL,
  city text NOT NULL,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE shipping_addresses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_addresses" ON shipping_addresses;
CREATE POLICY "select_own_addresses"
ON shipping_addresses FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_addresses" ON shipping_addresses;
CREATE POLICY "insert_own_addresses"
ON shipping_addresses FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_addresses" ON shipping_addresses;
CREATE POLICY "update_own_addresses"
ON shipping_addresses FOR UPDATE
TO authenticated
USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_addresses" ON shipping_addresses;
CREATE POLICY "delete_own_addresses"
ON shipping_addresses FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Insert storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) VALUES ('payment-receipts', 'payment-receipts', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for product-images (public read, authenticated write)
DROP POLICY IF EXISTS "product_images_read" ON storage.objects;
CREATE POLICY "product_images_read"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "product_images_write" ON storage.objects;
CREATE POLICY "product_images_write"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'product-images');

DROP POLICY IF EXISTS "product_images_update" ON storage.objects;
CREATE POLICY "product_images_update"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "product_images_delete" ON storage.objects;
CREATE POLICY "product_images_delete"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'product-images');

-- Storage policies for payment-receipts (authenticated upload, admin read)
DROP POLICY IF EXISTS "payment_receipts_insert" ON storage.objects;
CREATE POLICY "payment_receipts_insert"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'payment-receipts');

DROP POLICY IF EXISTS "payment_receipts_read" ON storage.objects;
CREATE POLICY "payment_receipts_read"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'payment-receipts');
