/*
  # Create Magazine Articles and Contests System

  1. New Tables
    - `article_categories`
      - `id` (uuid, primary key)
      - `name` (text)
      - `icon` (text)
      - `description` (text)
      - `created_at` (timestamptz)

    - `articles`
      - `id` (uuid, primary key)
      - `author_id` (uuid, foreign key to profiles)
      - `category_id` (uuid, foreign key to article_categories)
      - `title` (text)
      - `subtitle` (text)
      - `content` (text)
      - `cover_image_url` (text)
      - `tags` (text array)
      - `is_published` (boolean)
      - `views_count` (integer)
      - `likes_count` (integer)
      - `target_gender` (text: 'female', 'male', or 'all')
      - `contest_id` (uuid, nullable, for contest entries)
      - `created_at` (timestamptz)
      - `published_at` (timestamptz)

    - `article_contests`
      - `id` (uuid, primary key)
      - `title` (text)
      - `description` (text)
      - `category_id` (uuid, foreign key to article_categories)
      - `prize_description` (text)
      - `start_date` (timestamptz)
      - `end_date` (timestamptz)
      - `is_active` (boolean)
      - `target_gender` (text: 'female', 'male', or 'all')
      - `winner_article_id` (uuid, nullable)
      - `created_at` (timestamptz)

    - `article_likes`
      - `id` (uuid, primary key)
      - `article_id` (uuid, foreign key to articles)
      - `user_id` (uuid, foreign key to profiles)
      - `created_at` (timestamptz)
      - Unique constraint on (article_id, user_id)

    - `article_comments`
      - `id` (uuid, primary key)
      - `article_id` (uuid, foreign key to articles)
      - `user_id` (uuid, foreign key to profiles)
      - `content` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can create and manage their own articles
    - Articles visible based on target_gender restrictions
    - Contest entries tracked separately
*/

-- Article Categories Table
CREATE TABLE IF NOT EXISTS article_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  icon text NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE article_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view article categories"
  ON article_categories
  FOR SELECT
  TO authenticated
  USING (true);

-- Insert default categories
INSERT INTO article_categories (name, icon, description) VALUES
  ('Bellezza', 'Sparkles', 'Trucchi, skincare, tendenze beauty'),
  ('Casa & Design', 'Home', 'Arredamento, decorazione, lifestyle'),
  ('Famiglia', 'Users', 'Genitorialità, relazioni, educazione'),
  ('Gossip & Celebrità', 'Star', 'News, tendenze, personaggi famosi'),
  ('Moda & Style', 'Shirt', 'Outfit, tendenze, consigli di stile'),
  ('Cucina & Ricette', 'ChefHat', 'Ricette, tecniche, food trends'),
  ('Benessere', 'Heart', 'Salute, fitness, mindfulness'),
  ('Viaggi', 'Plane', 'Destinazioni, consigli, esperienze')
ON CONFLICT (name) DO NOTHING;

-- Articles Table
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  category_id uuid REFERENCES article_categories(id) ON DELETE SET NULL,
  title text NOT NULL,
  subtitle text DEFAULT '',
  content text NOT NULL,
  cover_image_url text DEFAULT '',
  tags text[] DEFAULT '{}',
  is_published boolean DEFAULT false,
  views_count integer DEFAULT 0,
  likes_count integer DEFAULT 0,
  target_gender text NOT NULL DEFAULT 'all' CHECK (target_gender IN ('female', 'male', 'all')),
  contest_id uuid,
  created_at timestamptz DEFAULT now(),
  published_at timestamptz
);

ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view published articles matching their gender"
  ON articles
  FOR SELECT
  TO authenticated
  USING (
    is_published = true
    AND (
      target_gender = 'all'
      OR EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.gender = articles.target_gender
      )
    )
  );

CREATE POLICY "Users can view own articles"
  ON articles
  FOR SELECT
  TO authenticated
  USING (author_id = auth.uid());

CREATE POLICY "Users can create articles"
  ON articles
  FOR INSERT
  TO authenticated
  WITH CHECK (author_id = auth.uid());

CREATE POLICY "Users can update own articles"
  ON articles
  FOR UPDATE
  TO authenticated
  USING (author_id = auth.uid())
  WITH CHECK (author_id = auth.uid());

CREATE POLICY "Users can delete own articles"
  ON articles
  FOR DELETE
  TO authenticated
  USING (author_id = auth.uid());

-- Article Contests Table
CREATE TABLE IF NOT EXISTS article_contests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category_id uuid REFERENCES article_categories(id) ON DELETE SET NULL,
  prize_description text NOT NULL,
  start_date timestamptz NOT NULL,
  end_date timestamptz NOT NULL,
  is_active boolean DEFAULT true,
  target_gender text NOT NULL DEFAULT 'all' CHECK (target_gender IN ('female', 'male', 'all')),
  winner_article_id uuid REFERENCES articles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE article_contests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view active contests matching their gender"
  ON article_contests
  FOR SELECT
  TO authenticated
  USING (
    target_gender = 'all'
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.gender = article_contests.target_gender
    )
  );

-- Article Likes Table
CREATE TABLE IF NOT EXISTS article_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid REFERENCES articles(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(article_id, user_id)
);

ALTER TABLE article_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view likes on visible articles"
  ON article_likes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM articles
      WHERE articles.id = article_likes.article_id
      AND (
        articles.is_published = true
        OR articles.author_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can like articles"
  ON article_likes
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can unlike articles"
  ON article_likes
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Article Comments Table
CREATE TABLE IF NOT EXISTS article_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid REFERENCES articles(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE article_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view comments on visible articles"
  ON article_comments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM articles
      WHERE articles.id = article_comments.article_id
      AND (
        articles.is_published = true
        OR articles.author_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create comments"
  ON article_comments
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own comments"
  ON article_comments
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Add foreign key constraint for contest_id
ALTER TABLE articles
ADD CONSTRAINT articles_contest_id_fkey
FOREIGN KEY (contest_id) REFERENCES article_contests(id) ON DELETE SET NULL;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_articles_author ON articles(author_id);
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category_id);
CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_contest ON articles(contest_id);
CREATE INDEX IF NOT EXISTS idx_article_likes_article ON article_likes(article_id);
CREATE INDEX IF NOT EXISTS idx_article_comments_article ON article_comments(article_id);
