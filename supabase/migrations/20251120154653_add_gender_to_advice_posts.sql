/*
  # Add Gender Restriction to Advice Posts

  1. Changes
    - Add `target_gender` column to advice_posts table
    - Allow posts to target 'female', 'male', or 'all' genders
    - Default to 'all' for existing posts
  
  2. Security
    - Update RLS policies to filter posts by user gender
    - Users can only see posts matching their gender or posts for 'all'
*/

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'advice_posts' AND column_name = 'target_gender'
  ) THEN
    ALTER TABLE advice_posts 
    ADD COLUMN target_gender text DEFAULT 'all' 
    CHECK (target_gender IN ('female', 'male', 'all'));
  END IF;
END $$;

DROP POLICY IF EXISTS "Anyone can view published advice posts" ON advice_posts;

CREATE POLICY "Users can view advice posts for their gender"
  ON advice_posts
  FOR SELECT
  TO authenticated
  USING (
    is_published = true 
    AND (
      target_gender = 'all'
      OR (target_gender = 'female' AND EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'female'
      ))
      OR (target_gender = 'male' AND EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'male'
      ))
    )
  );

CREATE POLICY "Users can create advice posts"
  ON advice_posts
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own advice posts"
  ON advice_posts
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own advice posts"
  ON advice_posts
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

UPDATE advice_posts SET target_gender = 'all' WHERE target_gender IS NULL;
