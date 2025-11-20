/*
  # Create Marketplace Tables

  1. New Tables
    - `shops`
      - `id` (uuid, primary key)
      - `name` (text) - Nome del negozio
      - `description` (text) - Descrizione del negozio
      - `logo_url` (text) - URL del logo
      - `owner_id` (uuid) - Riferimento al proprietario
      - `marketplace_type` (text) - 'women' o 'men'
      - `created_at` (timestamptz)
    
    - `products`
      - `id` (uuid, primary key)
      - `shop_id` (uuid) - Riferimento al negozio
      - `name` (text) - Nome del prodotto
      - `description` (text) - Descrizione
      - `price` (decimal) - Prezzo
      - `image_url` (text) - URL immagine
      - `category` (text) - Categoria prodotto
      - `is_available` (boolean) - Disponibilità
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Add policies for public read access
    - Add policies for authenticated shop owners to manage their data
*/

CREATE TABLE IF NOT EXISTS shops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  logo_url text DEFAULT '',
  owner_id uuid,
  marketplace_type text NOT NULL CHECK (marketplace_type IN ('women', 'men')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid REFERENCES shops(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  price decimal(10,2) NOT NULL,
  image_url text DEFAULT '',
  category text NOT NULL,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view shops"
  ON shops
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can view available products"
  ON products
  FOR SELECT
  TO public
  USING (is_available = true);

CREATE POLICY "Authenticated users can create shops"
  ON shops
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Shop owners can update their shops"
  ON shops
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Shop owners can delete their shops"
  ON shops
  FOR DELETE
  TO authenticated
  USING (auth.uid() = owner_id);

CREATE POLICY "Shop owners can create products"
  ON products
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM shops
      WHERE shops.id = products.shop_id
      AND shops.owner_id = auth.uid()
    )
  );

CREATE POLICY "Shop owners can update their products"
  ON products
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM shops
      WHERE shops.id = products.shop_id
      AND shops.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM shops
      WHERE shops.id = products.shop_id
      AND shops.owner_id = auth.uid()
    )
  );

CREATE POLICY "Shop owners can delete their products"
  ON products
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM shops
      WHERE shops.id = products.shop_id
      AND shops.owner_id = auth.uid()
    )
  );
