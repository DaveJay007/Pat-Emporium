/*
# Fix orders INSERT policy to prevent self-verifying payments

1. Modified Policies
- `orders` INSERT: restrict payment_status to 'pending' only on insert
  Previously WITH CHECK (true) allowed anyone to set payment_status to 'verified'
*/

DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders"
ON orders FOR INSERT
TO anon, authenticated
WITH CHECK (payment_status = 'pending');
