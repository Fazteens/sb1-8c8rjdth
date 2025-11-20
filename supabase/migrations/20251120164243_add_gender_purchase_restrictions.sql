/*
  # Add Gender-Based Purchase Restrictions

  1. Changes
    - Drop existing cart_items insert policy
    - Create new cart_items insert policy with gender check
    - Drop existing order_items insert policy  
    - Create new order_items insert policy with gender check
    
  2. Security
    - Women can only add products from women's marketplace to cart
    - Men can only add products from men's marketplace to cart
    - Same restrictions apply to orders
    - Prevents cross-gender purchases at database level
*/

-- Drop and recreate cart_items insert policy with gender check
DROP POLICY IF EXISTS "Users can insert own cart items" ON cart_items;

CREATE POLICY "Users can insert own cart items with gender check"
  ON cart_items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 
      FROM products p
      INNER JOIN shops s ON s.id = p.shop_id
      INNER JOIN profiles prof ON prof.id = auth.uid()
      WHERE p.id = cart_items.product_id
      AND (
        (s.marketplace_type = 'women' AND prof.gender = 'female')
        OR (s.marketplace_type = 'men' AND prof.gender = 'male')
      )
    )
  );

-- Drop and recreate order_items insert policy with gender check
DROP POLICY IF EXISTS "Users can create order items" ON order_items;

CREATE POLICY "Users can create order items with gender check"
  ON order_items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM orders o
      INNER JOIN products p ON p.id = order_items.product_id
      INNER JOIN shops s ON s.id = p.shop_id
      INNER JOIN profiles prof ON prof.id = auth.uid()
      WHERE o.id = order_items.order_id 
      AND o.user_id = auth.uid()
      AND (
        (s.marketplace_type = 'women' AND prof.gender = 'female')
        OR (s.marketplace_type = 'men' AND prof.gender = 'male')
      )
    )
  );
