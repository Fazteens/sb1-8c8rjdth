/*
  # Create Digital Products and Gossip System

  1. New Tables
    - `digital_products`
      - `id` (uuid, primary key)
      - `seller_id` (uuid, foreign key to profiles)
      - `title` (text)
      - `description` (text)
      - `price` (numeric)
      - `pdf_url` (text)
      - `cover_image_url` (text)
      - `category` (text)
      - `marketplace_type` (text: 'women' or 'men')
      - `preview_pages` (text, optional preview)
      - `is_available` (boolean)
      - `downloads_count` (integer)
      - `created_at` (timestamptz)

    - `digital_purchases`
      - `id` (uuid, primary key)
      - `buyer_id` (uuid, foreign key to profiles)
      - `product_id` (uuid, foreign key to digital_products)
      - `purchase_date` (timestamptz)
      - `price_paid` (numeric)

    - `gossip_posts`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `content` (text)
      - `image_url` (text, optional)
      - `is_anonymous` (boolean)
      - `target_gender` (text: 'female', 'male', or 'all')
      - `likes_count` (integer)
      - `comments_count` (integer)
      - `created_at` (timestamptz)

    - `gossip_comments`
      - `id` (uuid, primary key)
      - `post_id` (uuid, foreign key to gossip_posts)
      - `user_id` (uuid, foreign key to profiles)
      - `content` (text)
      - `is_anonymous` (boolean)
      - `created_at` (timestamptz)

    - `gossip_likes`
      - `id` (uuid, primary key)
      - `post_id` (uuid, foreign key to gossip_posts)
      - `user_id` (uuid, foreign key to profiles)
      - `created_at` (timestamptz)
      - Unique constraint on (post_id, user_id)

  2. Security
    - Enable RLS on all tables
    - Digital products: sellers can manage their own, buyers can view available products
    - Purchases: users can view their own purchases
    - Gossip: users can create and view posts based on gender restrictions
*/

-- Digital Products Table
CREATE TABLE IF NOT EXISTS digital_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  price numeric NOT NULL CHECK (price >= 0),
  pdf_url text NOT NULL,
  cover_image_url text DEFAULT '',
  category text NOT NULL,
  marketplace_type text NOT NULL CHECK (marketplace_type IN ('women', 'men')),
  preview_pages text DEFAULT '',
  is_available boolean DEFAULT true,
  downloads_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE digital_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available digital products"
  ON digital_products
  FOR SELECT
  TO authenticated
  USING (is_available = true);

CREATE POLICY "Sellers can view own digital products"
  ON digital_products
  FOR SELECT
  TO authenticated
  USING (seller_id = auth.uid());

CREATE POLICY "Sellers can create digital products with gender match"
  ON digital_products
  FOR INSERT
  TO authenticated
  WITH CHECK (
    seller_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        (marketplace_type = 'women' AND profiles.gender = 'female')
        OR (marketplace_type = 'men' AND profiles.gender = 'male')
      )
    )
  );

CREATE POLICY "Sellers can update own digital products"
  ON digital_products
  FOR UPDATE
  TO authenticated
  USING (seller_id = auth.uid())
  WITH CHECK (seller_id = auth.uid());

CREATE POLICY "Sellers can delete own digital products"
  ON digital_products
  FOR DELETE
  TO authenticated
  USING (seller_id = auth.uid());

-- Digital Purchases Table
CREATE TABLE IF NOT EXISTS digital_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  product_id uuid REFERENCES digital_products(id) ON DELETE CASCADE NOT NULL,
  purchase_date timestamptz DEFAULT now(),
  price_paid numeric NOT NULL
);

ALTER TABLE digital_purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own purchases"
  ON digital_purchases
  FOR SELECT
  TO authenticated
  USING (buyer_id = auth.uid());

CREATE POLICY "Users can create purchases with gender check"
  ON digital_purchases
  FOR INSERT
  TO authenticated
  WITH CHECK (
    buyer_id = auth.uid()
    AND EXISTS (
      SELECT 1 
      FROM digital_products dp
      INNER JOIN profiles prof ON prof.id = auth.uid()
      WHERE dp.id = digital_purchases.product_id
      AND (
        (dp.marketplace_type = 'women' AND prof.gender = 'female')
        OR (dp.marketplace_type = 'men' AND prof.gender = 'male')
      )
    )
  );

-- Gossip Posts Table
CREATE TABLE IF NOT EXISTS gossip_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  image_url text DEFAULT '',
  is_anonymous boolean DEFAULT false,
  target_gender text NOT NULL DEFAULT 'all' CHECK (target_gender IN ('female', 'male', 'all')),
  likes_count integer DEFAULT 0,
  comments_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE gossip_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view gossip posts matching their gender"
  ON gossip_posts
  FOR SELECT
  TO authenticated
  USING (
    target_gender = 'all'
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.gender = gossip_posts.target_gender
    )
  );

CREATE POLICY "Users can create gossip posts"
  ON gossip_posts
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own gossip posts"
  ON gossip_posts
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own gossip posts"
  ON gossip_posts
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Gossip Comments Table
CREATE TABLE IF NOT EXISTS gossip_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid REFERENCES gossip_posts(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  is_anonymous boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE gossip_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view comments on visible posts"
  ON gossip_comments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM gossip_posts
      WHERE gossip_posts.id = gossip_comments.post_id
      AND (
        gossip_posts.target_gender = 'all'
        OR EXISTS (
          SELECT 1 FROM profiles
          WHERE profiles.id = auth.uid()
          AND profiles.gender = gossip_posts.target_gender
        )
      )
    )
  );

CREATE POLICY "Users can create comments"
  ON gossip_comments
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own comments"
  ON gossip_comments
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Gossip Likes Table
CREATE TABLE IF NOT EXISTS gossip_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid REFERENCES gossip_posts(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(post_id, user_id)
);

ALTER TABLE gossip_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view likes on visible posts"
  ON gossip_likes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM gossip_posts
      WHERE gossip_posts.id = gossip_likes.post_id
      AND (
        gossip_posts.target_gender = 'all'
        OR EXISTS (
          SELECT 1 FROM profiles
          WHERE profiles.id = auth.uid()
          AND profiles.gender = gossip_posts.target_gender
        )
      )
    )
  );

CREATE POLICY "Users can like posts"
  ON gossip_likes
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can unlike posts"
  ON gossip_likes
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_digital_products_seller ON digital_products(seller_id);
CREATE INDEX IF NOT EXISTS idx_digital_products_marketplace ON digital_products(marketplace_type);
CREATE INDEX IF NOT EXISTS idx_digital_purchases_buyer ON digital_purchases(buyer_id);
CREATE INDEX IF NOT EXISTS idx_gossip_posts_user ON gossip_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_gossip_posts_gender ON gossip_posts(target_gender);
CREATE INDEX IF NOT EXISTS idx_gossip_comments_post ON gossip_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_gossip_likes_post ON gossip_likes(post_id);
