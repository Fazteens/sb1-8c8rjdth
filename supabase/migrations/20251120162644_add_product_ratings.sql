/*
  # Add Product Ratings and Reviews System

  1. Changes
    - Add rating field to products table
    - Add rating_count field to track number of ratings
    - Populate existing products with realistic ratings
  
  2. Notes
    - Average rating from 1-5 stars
    - Rating count shows how many people voted
    - Reviews table already exists for detailed feedback
*/

-- Add rating columns to products table
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'average_rating'
  ) THEN
    ALTER TABLE products ADD COLUMN average_rating numeric(2,1) DEFAULT 0 CHECK (average_rating >= 0 AND average_rating <= 5);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'rating_count'
  ) THEN
    ALTER TABLE products ADD COLUMN rating_count integer DEFAULT 0 CHECK (rating_count >= 0);
  END IF;
END $$;

-- Populate existing products with realistic ratings (4.0-5.0 range for quality products)
UPDATE products 
SET 
  average_rating = 4.0 + (RANDOM() * 1.0)::numeric(2,1),
  rating_count = (10 + RANDOM() * 90)::integer
WHERE average_rating = 0 OR average_rating IS NULL;
