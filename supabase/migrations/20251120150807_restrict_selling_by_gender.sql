/*
  # Restrict Selling by Gender

  1. Policy Updates
    - Drop existing policies for shop and product creation
    - Create new policies that check user gender matches marketplace type
    - Women can only create shops/products in 'women' marketplace
    - Men can only create shops/products in 'men' marketplace

  2. Security
    - Enforce gender-based selling restrictions
    - Users can only manage shops/products that match their gender
*/

-- Drop existing policies for shops
DROP POLICY IF EXISTS "Authenticated users can create shops" ON shops;
DROP POLICY IF EXISTS "Shop owners can update their shops" ON shops;
DROP POLICY IF EXISTS "Shop owners can delete their shops" ON shops;

-- Drop existing policies for products
DROP POLICY IF EXISTS "Shop owners can create products" ON products;
DROP POLICY IF EXISTS "Shop owners can update their products" ON products;
DROP POLICY IF EXISTS "Shop owners can delete their products" ON products;

-- Create new policies for shops with gender restrictions
CREATE POLICY "Users can create shops matching their gender"
  ON shops
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = owner_id
    AND (
      (marketplace_type = 'women' AND EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'female'
      ))
      OR
      (marketplace_type = 'men' AND EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'male'
      ))
    )
  );

CREATE POLICY "Shop owners can update their shops"
  ON shops
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = owner_id
    AND (
      (marketplace_type = 'women' AND EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'female'
      ))
      OR
      (marketplace_type = 'men' AND EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'male'
      ))
    )
  )
  WITH CHECK (
    auth.uid() = owner_id
    AND (
      (marketplace_type = 'women' AND EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'female'
      ))
      OR
      (marketplace_type = 'men' AND EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'male'
      ))
    )
  );

CREATE POLICY "Shop owners can delete their shops"
  ON shops
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = owner_id
    AND (
      (marketplace_type = 'women' AND EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'female'
      ))
      OR
      (marketplace_type = 'men' AND EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'male'
      ))
    )
  );

-- Create new policies for products with gender restrictions
CREATE POLICY "Shop owners can create products in matching marketplace"
  ON products
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM shops
      JOIN profiles ON profiles.id = shops.owner_id
      WHERE shops.id = products.shop_id
      AND shops.owner_id = auth.uid()
      AND (
        (shops.marketplace_type = 'women' AND profiles.gender = 'female')
        OR
        (shops.marketplace_type = 'men' AND profiles.gender = 'male')
      )
    )
  );

CREATE POLICY "Shop owners can update their products"
  ON products
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM shops
      JOIN profiles ON profiles.id = shops.owner_id
      WHERE shops.id = products.shop_id
      AND shops.owner_id = auth.uid()
      AND (
        (shops.marketplace_type = 'women' AND profiles.gender = 'female')
        OR
        (shops.marketplace_type = 'men' AND profiles.gender = 'male')
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM shops
      JOIN profiles ON profiles.id = shops.owner_id
      WHERE shops.id = products.shop_id
      AND shops.owner_id = auth.uid()
      AND (
        (shops.marketplace_type = 'women' AND profiles.gender = 'female')
        OR
        (shops.marketplace_type = 'men' AND profiles.gender = 'male')
      )
    )
  );

CREATE POLICY "Shop owners can delete their products"
  ON products
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM shops
      JOIN profiles ON profiles.id = shops.owner_id
      WHERE shops.id = products.shop_id
      AND shops.owner_id = auth.uid()
      AND (
        (shops.marketplace_type = 'women' AND profiles.gender = 'female')
        OR
        (shops.marketplace_type = 'men' AND profiles.gender = 'male')
      )
    )
  );
