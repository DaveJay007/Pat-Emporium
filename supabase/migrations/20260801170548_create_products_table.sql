/*
# Create products table for Pat Emporium e-commerce app

1. New Tables
- `products`
  - `id` (uuid, primary key, auto-generated)
  - `name` (text, not null) — product name
  - `description` (text, not null) — short product description
  - `price` (numeric, not null) — current sale price
  - `original_price` (numeric, not null) — original price before discount (shown crossed out)
  - `image_url` (text, not null) — product image URL
  - `category` (text, not null) — one of 'cakes', 'cosmetics', 'foods'
  - `rating` (numeric, default 4.5) — average rating 0–5
  - `reviews` (integer, default 0) — number of reviews
  - `trending` (boolean, default false) — whether the product appears in the Trends tab
  - `created_at` (timestamptz, default now())
2. Security
- Enable RLS on `products`.
- Allow anon + authenticated read access (public catalog, no sign-in required to browse).
- Allow authenticated insert/update/delete (admin manages products after signing in).
3. Seed Data
- Inserts 18 products across cakes, cosmetics, and foods categories with real image URLs.
*/

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL,
  original_price numeric(10,2) NOT NULL,
  image_url text NOT NULL,
  category text NOT NULL CHECK (category IN ('cakes', 'cosmetics', 'foods')),
  rating numeric(2,1) NOT NULL DEFAULT 4.5,
  reviews integer NOT NULL DEFAULT 0,
  trending boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Public read access for browsing the catalog (no sign-in needed)
DROP POLICY IF EXISTS "anon_read_products" ON products;
CREATE POLICY "anon_read_products"
ON products FOR SELECT
TO anon, authenticated
USING (true);

-- Authenticated (admin) can insert new products
DROP POLICY IF EXISTS "auth_insert_products" ON products;
CREATE POLICY "auth_insert_products"
ON products FOR INSERT
TO authenticated
WITH CHECK (true);

-- Authenticated (admin) can update products
DROP POLICY IF EXISTS "auth_update_products" ON products;
CREATE POLICY "auth_update_products"
ON products FOR UPDATE
TO authenticated
USING (true) WITH CHECK (true);

-- Authenticated (admin) can delete products
DROP POLICY IF EXISTS "auth_delete_products" ON products;
CREATE POLICY "auth_delete_products"
ON products FOR DELETE
TO authenticated
USING (true);

-- Seed data: Cakes
INSERT INTO products (name, description, price, original_price, image_url, category, rating, reviews, trending) VALUES
('Chocolate Truffle Cake', 'Rich chocolate ganache layered with moist sponge', 24.99, 45.00, 'https://images.pexels.com/photos/15823267/pexels-photo-15823267.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'cakes', 4.8, 124, true),
('Strawberry Cream Cake', 'Fresh strawberries on vanilla cream frosting', 19.99, 35.00, 'https://images.pexels.com/photos/34563914/pexels-photo-34563914.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'cakes', 4.7, 89, false),
('Chocolate Brownie Deluxe', 'Fudgy brownie dusted with premium cocoa', 12.99, 22.00, 'https://images.pexels.com/photos/38028980/pexels-photo-38028980.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'cakes', 4.9, 210, true),
('Mint Chocolate Cake', 'Chocolate cake with mint drizzle and nuts', 22.99, 38.00, 'https://images.pexels.com/photos/37418888/pexels-photo-37418888.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'cakes', 4.6, 67, false),
('Glazed Donut Pack', 'Pack of 6 chocolate-glazed donuts with white drizzle', 14.99, 25.00, 'https://images.pexels.com/photos/2955820/pexels-photo-2955820.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'cakes', 4.5, 156, true),
('Raspberry Chocolate Dessert', 'Gourmet chocolate dessert with fresh raspberries', 16.99, 28.00, 'https://images.pexels.com/photos/9271569/pexels-photo-9271569.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'cakes', 4.9, 92, false)
ON CONFLICT DO NOTHING;

-- Seed data: Cosmetics
INSERT INTO products (name, description, price, original_price, image_url, category, rating, reviews, trending) VALUES
('Matte Lipstick Set', 'Set of 5 long-lasting matte lipsticks', 18.99, 40.00, 'https://images.pexels.com/photos/6527702/pexels-photo-6527702.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'cosmetics', 4.7, 203, true),
('Beauty Makeup Collection', 'Complete makeup palette with brushes', 34.99, 65.00, 'https://images.pexels.com/photos/6527699/pexels-photo-6527699.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'cosmetics', 4.6, 178, false),
('Peach Makeup Kit', 'Vibrant makeup tools on peach tones', 27.99, 50.00, 'https://images.pexels.com/photos/3018845/pexels-photo-3018845.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'cosmetics', 4.5, 145, true),
('Color Lip Gloss Tubes', 'Glossy lip color collection on mirror display', 15.99, 30.00, 'https://images.pexels.com/photos/6527700/pexels-photo-6527700.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'cosmetics', 4.4, 98, false),
('Eye & Lip Palette', 'Matte lip creams and eyeliners set', 22.99, 42.00, 'https://images.pexels.com/photos/6527697/pexels-photo-6527697.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'cosmetics', 4.8, 167, true),
('Luxury Beauty Bundle', 'Perfume, makeup, and elegant accessories', 49.99, 90.00, 'https://images.pexels.com/photos/3750640/pexels-photo-3750640.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'cosmetics', 4.9, 234, false)
ON CONFLICT DO NOTHING;

-- Seed data: Foods
INSERT INTO products (name, description, price, original_price, image_url, category, rating, reviews, trending) VALUES
('Berry Mousse Dessert', 'Light mousse with blueberries and berry sauce', 13.99, 24.00, 'https://images.pexels.com/photos/6241118/pexels-photo-6241118.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'foods', 4.7, 112, true),
('Gourmet Escargot', 'Classic French escargot with edible flower garnish', 29.99, 55.00, 'https://images.pexels.com/photos/35258512/pexels-photo-35258512.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'foods', 4.6, 45, false),
('Kebab Platter', 'Grilled kebabs on creamy mashed potatoes', 17.99, 32.00, 'https://images.pexels.com/photos/2739250/pexels-photo-2739250.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'foods', 4.8, 189, true),
('Mille-Feuille pastry', 'Layered pastry with blueberries and caramelized nuts', 11.99, 20.00, 'https://images.pexels.com/photos/8738018/pexels-photo-8738018.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'foods', 4.5, 76, false),
('Salmon Tartare', 'Fresh salmon tartare with vibrant garnishes', 26.99, 48.00, 'https://images.pexels.com/photos/38431244/pexels-photo-38431244.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'foods', 4.9, 134, true),
('Grilled Fish Fillet', 'Exquisite grilled fish with vegetable garnish', 21.99, 38.00, 'https://images.pexels.com/photos/6046747/pexels-photo-6046747.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'foods', 4.6, 88, false),
('Crispy Potato Cutlet', 'Golden cutlet with salad and dipping sauce', 9.99, 18.00, 'https://images.pexels.com/photos/7627441/pexels-photo-7627441.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'foods', 4.4, 201, true),
('Pasta with Cherry Tomatoes', 'Italian pasta with fresh cherry tomatoes and wine', 15.99, 28.00, 'https://images.pexels.com/photos/983587/pexels-photo-983587.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'foods', 4.7, 143, false),
('Fine Dining Steak Set', 'Steak with wine and pasta, restaurant style', 34.99, 60.00, 'https://images.pexels.com/photos/35839634/pexels-photo-35839634.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'foods', 4.9, 67, true),
('Blackberry Dessert Plate', 'Gourmet dessert with fresh blackberries and mint', 12.99, 22.00, 'https://images.pexels.com/photos/31064587/pexels-photo-31064587.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'foods', 4.5, 54, false)
ON CONFLICT DO NOTHING;

-- Add index on category for filtering
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_trending ON products(trending) WHERE trending = true;
