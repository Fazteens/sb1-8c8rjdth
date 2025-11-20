# Database Setup Instructions

This application requires a Supabase database. Follow these steps to set up your database:

## 1. Access Supabase Dashboard

Go to your Supabase project dashboard at: https://0ec90b57d6e95fcbda19832f.supabase.co

## 2. Run SQL Migration

Navigate to the SQL Editor in your Supabase dashboard and run the following SQL script:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  birth_date date NOT NULL,
  bio text DEFAULT '',
  avatar_url text,
  is_verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Advice categories table
CREATE TABLE IF NOT EXISTS advice_categories (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL,
  description text DEFAULT '',
  icon text DEFAULT 'heart',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE advice_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view categories"
  ON advice_categories FOR SELECT TO authenticated USING (true);

-- Advice posts table
CREATE TABLE IF NOT EXISTS advice_posts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  category_id uuid REFERENCES advice_categories(id) ON DELETE SET NULL,
  title text NOT NULL,
  content text NOT NULL,
  tags text[] DEFAULT '{}',
  image_url text,
  likes_count integer DEFAULT 0,
  comments_count integer DEFAULT 0,
  is_published boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE advice_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published posts"
  ON advice_posts FOR SELECT TO authenticated
  USING (is_published = true OR author_id = auth.uid());

CREATE POLICY "Users can insert own posts"
  ON advice_posts FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own posts"
  ON advice_posts FOR UPDATE TO authenticated
  USING (auth.uid() = author_id) WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can delete own posts"
  ON advice_posts FOR DELETE TO authenticated USING (auth.uid() = author_id);

-- Advice comments table
CREATE TABLE IF NOT EXISTS advice_comments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id uuid REFERENCES advice_posts(id) ON DELETE CASCADE NOT NULL,
  author_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE advice_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view comments"
  ON advice_comments FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert comments"
  ON advice_comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can delete own comments"
  ON advice_comments FOR DELETE TO authenticated USING (auth.uid() = author_id);

-- Advice likes table
CREATE TABLE IF NOT EXISTS advice_likes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id uuid REFERENCES advice_posts(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(post_id, user_id)
);

ALTER TABLE advice_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view likes"
  ON advice_likes FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert own likes"
  ON advice_likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own likes"
  ON advice_likes FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Shops table
CREATE TABLE IF NOT EXISTS shops (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  logo_url text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE shops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active shops"
  ON shops FOR SELECT TO authenticated
  USING (is_active = true OR owner_id = auth.uid());

CREATE POLICY "Users can insert own shops"
  ON shops FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Shop owners can update own shops"
  ON shops FOR UPDATE TO authenticated
  USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id uuid REFERENCES shops(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  price decimal(10,2) NOT NULL,
  image_url text,
  category text DEFAULT '',
  stock integer DEFAULT 0,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available products"
  ON products FOR SELECT TO authenticated USING (is_available = true);

CREATE POLICY "Shop owners can manage products"
  ON products FOR ALL TO authenticated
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

-- Emergency contacts table
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  contact_name text NOT NULL,
  contact_phone text NOT NULL,
  contact_email text,
  priority integer CHECK (priority >= 1 AND priority <= 3) NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, priority)
);

ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own emergency contacts"
  ON emergency_contacts FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own emergency contacts"
  ON emergency_contacts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own emergency contacts"
  ON emergency_contacts FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own emergency contacts"
  ON emergency_contacts FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Emergency alerts table
CREATE TABLE IF NOT EXISTS emergency_alerts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  location text DEFAULT '',
  trigger_method text DEFAULT 'button',
  trigger_word text,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE emergency_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own alerts"
  ON emergency_alerts FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own alerts"
  ON emergency_alerts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own alerts"
  ON emergency_alerts FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Insert default advice categories
INSERT INTO advice_categories (name, slug, description, icon) VALUES
  ('Relazioni', 'relazioni', 'Consigli su relazioni di coppia e amore', 'heart'),
  ('Cibo', 'cibo', 'Ricette e consigli culinari', 'utensils'),
  ('Moda', 'moda', 'Consigli su stile e abbigliamento', 'shirt'),
  ('Regali', 'regali', 'Idee per regali perfetti', 'gift'),
  ('Ricette', 'ricette', 'Ricette e tecniche di cucina', 'chef-hat'),
  ('Poesia', 'poesia', 'Poesie e espressioni artistiche', 'feather'),
  ('Intimità', 'intimita', 'Consigli su intimità e sessualità', 'lock'),
  ('Bellezza', 'bellezza', 'Cura della pelle e makeup', 'sparkles'),
  ('Wellness', 'wellness', 'Benessere fisico e mentale', 'heart-pulse'),
  ('Carriera', 'carriera', 'Consigli professionali', 'briefcase')
ON CONFLICT (slug) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_advice_posts_author ON advice_posts(author_id);
CREATE INDEX IF NOT EXISTS idx_advice_posts_category ON advice_posts(category_id);
CREATE INDEX IF NOT EXISTS idx_advice_comments_post ON advice_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_products_shop ON products(shop_id);
CREATE INDEX IF NOT EXISTS idx_emergency_contacts_user ON emergency_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_emergency_alerts_user ON emergency_alerts(user_id);
```

## 3. Verify Setup

After running the SQL script:
1. Check that all tables were created successfully
2. Verify that Row Level Security (RLS) is enabled on all tables
3. Confirm that the default categories were inserted

## 4. Start Using the Application

Once the database is set up, you can start using the application. The features include:
- User registration with age verification (18+)
- Advice marketplace with categories
- Boutique for products
- Emergency alert system with voice activation
