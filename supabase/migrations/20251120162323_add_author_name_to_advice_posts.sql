/*
  # Add Author Name Override to Advice Posts

  1. Changes
    - Add `author_name` column to `advice_posts` table
    - This allows displaying custom author names without needing auth users
    - Useful for demo content and privacy
  
  2. Notes
    - If author_name is set, it will be displayed instead of profile full_name
    - Existing posts can optionally have author names added
*/

-- Add author_name column to advice_posts
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'advice_posts' AND column_name = 'author_name'
  ) THEN
    ALTER TABLE advice_posts ADD COLUMN author_name text DEFAULT NULL;
  END IF;
END $$;

-- Update existing profile name
UPDATE profiles 
SET full_name = 'Marco Rossi'
WHERE full_name = 'jameleddine oueslati';

-- Assign random female names to existing travel/empowerment posts
WITH random_names AS (
  SELECT unnest(ARRAY[
    'Sofia Bianchi', 'Giulia Romano', 'Alessia Ferrari', 'Chiara Colombo',
    'Elena Ricci', 'Martina Conti', 'Francesca Marino', 'Valentina Greco',
    'Laura Mancini', 'Sara Lombardi', 'Camilla Esposito', 'Beatrice Gallo',
    'Federica Caruso', 'Silvia Moretti', 'Roberta Bruno', 'Giorgia Vitale'
  ]) as name
),
posts_to_update AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at) as rn
  FROM advice_posts
  WHERE target_gender IN ('female', 'all')
),
names_with_rn AS (
  SELECT name, ROW_NUMBER() OVER () as rn
  FROM random_names
)
UPDATE advice_posts
SET author_name = names_with_rn.name
FROM posts_to_update
JOIN names_with_rn ON (posts_to_update.rn - 1) % 16 + 1 = names_with_rn.rn
WHERE advice_posts.id = posts_to_update.id;
