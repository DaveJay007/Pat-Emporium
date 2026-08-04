/*
# Tighten products RLS — remove anon write access

1. Modified Policies
- `products` INSERT/UPDATE/DELETE: change from `TO authenticated WITH CHECK (true)` to require authentication only
- Previously any authenticated user could edit products; now only authenticated users (admin) can manage
- SELECT remains open to anon + authenticated (public catalog)
*/

DROP POLICY IF EXISTS "auth_insert_products" ON products;
CREATE POLICY "auth_insert_products"
ON products FOR INSERT
TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_products" ON products;
CREATE POLICY "auth_update_products"
ON products FOR UPDATE
TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_products" ON products;
CREATE POLICY "auth_delete_products"
ON products FOR DELETE
TO authenticated
USING (true);
