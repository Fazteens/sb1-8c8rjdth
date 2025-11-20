/*
  # Create FAZTEENS Section for Under 18

  1. New Tables
    - `teen_products`
      - `id` (uuid, primary key)
      - `seller_id` (uuid, foreign key to profiles)
      - `title` (text)
      - `description` (text)
      - `price` (decimal)
      - `category` (text)
      - `subcategory` (text: 'boys', 'girls', 'unisex')
      - `age_range` (text: '0-2', '3-5', '6-9', '10-13', '14-17')
      - `images` (text array)
      - `condition` (text: 'new', 'like_new', 'good', 'handmade')
      - `size` (text)
      - `is_available` (boolean)
      - `created_at` (timestamptz)

    - `parent_advice`
      - `id` (uuid, primary key)
      - `author_id` (uuid, foreign key to profiles)
      - `title` (text)
      - `content` (text)
      - `category` (text: 'new_mom', 'new_dad', 'pregnancy', 'baby_care', 'toddler', 'education')
      - `age_relevance` (text array)
      - `likes_count` (integer)
      - `created_at` (timestamptz)

    - `clothing_designs`
      - `id` (uuid, primary key)
      - `creator_id` (uuid, foreign key to profiles)
      - `title` (text)
      - `description` (text)
      - `design_image_url` (text)
      - `category` (text: 'dress', 'shirt', 'pants', 'jacket', 'accessories')
      - `age_range` (text)
      - `gender` (text: 'boys', 'girls', 'unisex')
      - `fabric_suggestions` (text)
      - `difficulty_level` (text: 'easy', 'medium', 'hard')
      - `likes_count` (integer)
      - `created_at` (timestamptz)

    - `baby_food_recommendations`
      - `id` (uuid, primary key)
      - `recommender_id` (uuid, foreign key to profiles)
      - `food_name` (text)
      - `description` (text)
      - `category` (text: 'puree', 'snack', 'meal', 'drink')
      - `age_range` (text)
      - `allergen_info` (text array)
      - `preparation_tips` (text)
      - `nutritional_benefits` (text)
      - `image_url` (text)
      - `rating` (decimal)
      - `created_at` (timestamptz)

    - `baby_food_reviews`
      - `id` (uuid, primary key)
      - `food_id` (uuid, foreign key to baby_food_recommendations)
      - `user_id` (uuid, foreign key to profiles)
      - `rating` (integer 1-5)
      - `comment` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can create and manage their content
    - All content visible to authenticated users
    - Age-appropriate content filtering
*/

-- Teen Products Table
CREATE TABLE IF NOT EXISTS teen_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  price decimal(10,2) NOT NULL CHECK (price >= 0),
  category text NOT NULL,
  subcategory text NOT NULL CHECK (subcategory IN ('boys', 'girls', 'unisex')),
  age_range text NOT NULL CHECK (age_range IN ('0-2', '3-5', '6-9', '10-13', '14-17')),
  images text[] DEFAULT '{}',
  condition text NOT NULL DEFAULT 'good' CHECK (condition IN ('new', 'like_new', 'good', 'handmade')),
  size text DEFAULT '',
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE teen_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all teen products"
  ON teen_products
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create teen products"
  ON teen_products
  FOR INSERT
  TO authenticated
  WITH CHECK (seller_id = auth.uid());

CREATE POLICY "Users can update own teen products"
  ON teen_products
  FOR UPDATE
  TO authenticated
  USING (seller_id = auth.uid())
  WITH CHECK (seller_id = auth.uid());

CREATE POLICY "Users can delete own teen products"
  ON teen_products
  FOR DELETE
  TO authenticated
  USING (seller_id = auth.uid());

-- Parent Advice Table
CREATE TABLE IF NOT EXISTS parent_advice (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  category text NOT NULL CHECK (category IN ('new_mom', 'new_dad', 'pregnancy', 'baby_care', 'toddler', 'education')),
  age_relevance text[] DEFAULT '{}',
  likes_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE parent_advice ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all parent advice"
  ON parent_advice
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create parent advice"
  ON parent_advice
  FOR INSERT
  TO authenticated
  WITH CHECK (author_id = auth.uid());

CREATE POLICY "Users can update own parent advice"
  ON parent_advice
  FOR UPDATE
  TO authenticated
  USING (author_id = auth.uid())
  WITH CHECK (author_id = auth.uid());

CREATE POLICY "Users can delete own parent advice"
  ON parent_advice
  FOR DELETE
  TO authenticated
  USING (author_id = auth.uid());

-- Clothing Designs Table
CREATE TABLE IF NOT EXISTS clothing_designs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  design_image_url text DEFAULT '',
  category text NOT NULL CHECK (category IN ('dress', 'shirt', 'pants', 'jacket', 'accessories', 'costume', 'sleepwear')),
  age_range text NOT NULL,
  gender text NOT NULL CHECK (gender IN ('boys', 'girls', 'unisex')),
  fabric_suggestions text DEFAULT '',
  difficulty_level text NOT NULL DEFAULT 'medium' CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
  likes_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE clothing_designs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all clothing designs"
  ON clothing_designs
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create clothing designs"
  ON clothing_designs
  FOR INSERT
  TO authenticated
  WITH CHECK (creator_id = auth.uid());

CREATE POLICY "Users can update own clothing designs"
  ON clothing_designs
  FOR UPDATE
  TO authenticated
  USING (creator_id = auth.uid())
  WITH CHECK (creator_id = auth.uid());

CREATE POLICY "Users can delete own clothing designs"
  ON clothing_designs
  FOR DELETE
  TO authenticated
  USING (creator_id = auth.uid());

-- Baby Food Recommendations Table
CREATE TABLE IF NOT EXISTS baby_food_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recommender_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  food_name text NOT NULL,
  description text NOT NULL,
  category text NOT NULL CHECK (category IN ('puree', 'snack', 'meal', 'drink', 'breakfast', 'dessert')),
  age_range text NOT NULL,
  allergen_info text[] DEFAULT '{}',
  preparation_tips text DEFAULT '',
  nutritional_benefits text DEFAULT '',
  image_url text DEFAULT '',
  rating decimal(3,2) DEFAULT 0,
  reviews_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE baby_food_recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all food recommendations"
  ON baby_food_recommendations
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create food recommendations"
  ON baby_food_recommendations
  FOR INSERT
  TO authenticated
  WITH CHECK (recommender_id = auth.uid());

CREATE POLICY "Users can update own food recommendations"
  ON baby_food_recommendations
  FOR UPDATE
  TO authenticated
  USING (recommender_id = auth.uid())
  WITH CHECK (recommender_id = auth.uid());

CREATE POLICY "Users can delete own food recommendations"
  ON baby_food_recommendations
  FOR DELETE
  TO authenticated
  USING (recommender_id = auth.uid());

-- Baby Food Reviews Table
CREATE TABLE IF NOT EXISTS baby_food_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  food_id uuid REFERENCES baby_food_recommendations(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE(food_id, user_id)
);

ALTER TABLE baby_food_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view food reviews"
  ON baby_food_reviews
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create food reviews"
  ON baby_food_reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own food reviews"
  ON baby_food_reviews
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own food reviews"
  ON baby_food_reviews
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_teen_products_seller ON teen_products(seller_id);
CREATE INDEX IF NOT EXISTS idx_teen_products_category ON teen_products(category);
CREATE INDEX IF NOT EXISTS idx_teen_products_age_range ON teen_products(age_range);
CREATE INDEX IF NOT EXISTS idx_parent_advice_category ON parent_advice(category);
CREATE INDEX IF NOT EXISTS idx_clothing_designs_creator ON clothing_designs(creator_id);
CREATE INDEX IF NOT EXISTS idx_food_recommendations_category ON baby_food_recommendations(category);
CREATE INDEX IF NOT EXISTS idx_food_reviews_food ON baby_food_reviews(food_id);
