/*
# Create orders and order_items tables for Pat Emporium

1. New Tables
- `orders`
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, nullable — links to auth.users for signed-in customers)
  - `customer_name` (text, not null) — name of the person placing the order
  - `customer_email` (text, not null) — email for contact
  - `customer_phone` (text, nullable) — phone number
  - `delivery_address` (text, nullable) — where to deliver
  - `total_amount` (numeric, not null) — total order cost
  - `status` (text, not null, default 'pending') — pending, confirmed, shipped, delivered, cancelled
  - `items_count` (integer, not null, default 0) — total number of items
  - `notes` (text, nullable) — customer notes
  - `created_at` (timestamptz, default now())
- `order_items`
  - `id` (uuid, primary key, auto-generated)
  - `order_id` (uuid, foreign key to orders, on delete cascade)
  - `product_id` (uuid, nullable — may not link if product deleted)
  - `product_name` (text, not null) — snapshot of name at order time
  - `product_image` (text, nullable) — snapshot of image URL
  - `price` (numeric, not null) — snapshot of price at order time
  - `quantity` (integer, not null) — how many ordered
2. Security
- Enable RLS on both tables.
- Anyone (anon + authenticated) can create orders — customers don't need to sign in to buy.
- Only authenticated users can read/update/delete orders (admin access).
*/

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text DEFAULT '',
  delivery_address text DEFAULT '',
  total_amount numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  items_count integer NOT NULL DEFAULT 0,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Anyone can create an order (checkout doesn't require sign-in)
DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders"
ON orders FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Only authenticated (admin) can view orders
DROP POLICY IF EXISTS "auth_read_orders" ON orders;
CREATE POLICY "auth_read_orders"
ON orders FOR SELECT
TO authenticated
USING (true);

-- Only authenticated (admin) can update order status
DROP POLICY IF EXISTS "auth_update_orders" ON orders;
CREATE POLICY "auth_update_orders"
ON orders FOR UPDATE
TO authenticated
USING (true) WITH CHECK (true);

-- Only authenticated (admin) can delete orders
DROP POLICY IF EXISTS "auth_delete_orders" ON orders;
CREATE POLICY "auth_delete_orders"
ON orders FOR DELETE
TO authenticated
USING (true);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid,
  product_name text NOT NULL,
  product_image text,
  price numeric(10,2) NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Anyone can create order items (part of checkout)
DROP POLICY IF EXISTS "anon_insert_order_items" ON order_items;
CREATE POLICY "anon_insert_order_items"
ON order_items FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Only authenticated (admin) can view order items
DROP POLICY IF EXISTS "auth_read_order_items" ON order_items;
CREATE POLICY "auth_read_order_items"
ON order_items FOR SELECT
TO authenticated
USING (true);

-- Only authenticated (admin) can delete order items
DROP POLICY IF EXISTS "auth_delete_order_items" ON order_items;
CREATE POLICY "auth_delete_order_items"
ON order_items FOR DELETE
TO authenticated
USING (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
