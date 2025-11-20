/*
  # Create Travel and Destinations System

  1. New Tables
    - `destinations`: Store travel destinations (beaches, countries, cities)
      - `id` (uuid, primary key)
      - `name` (text) - Destination name
      - `country` (text) - Country name
      - `type` (text) - beach, city, country, resort
      - `description` (text) - Full description
      - `image_url` (text) - Main image
      - `gallery_urls` (text[]) - Array of images
      - `best_season` (text) - Best time to visit
      - `avg_temperature` (text) - Average temperature
      - `featured` (boolean) - Featured destination
      - `created_at` (timestamptz)
    
    - `travel_services`: Store luxury travel services
      - `id` (uuid, primary key)
      - `destination_id` (uuid, foreign key to destinations)
      - `service_type` (text) - private_jet, hotel, villa_rental, yacht, concierge
      - `provider_name` (text) - Service provider name
      - `description` (text) - Service description
      - `price_range` (text) - Price indication
      - `contact_email` (text) - Contact email
      - `contact_phone` (text) - Contact phone
      - `website_url` (text) - Website
      - `features` (text[]) - Array of features
      - `image_url` (text) - Service image
      - `is_active` (boolean) - Active status
      - `created_at` (timestamptz)
    
    - `travel_bookings`: Store booking inquiries
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `destination_id` (uuid, foreign key to destinations)
      - `service_id` (uuid, foreign key to travel_services)
      - `travel_dates` (text) - Requested dates
      - `guests_count` (integer) - Number of guests
      - `special_requests` (text) - Special requests
      - `status` (text) - pending, confirmed, cancelled
      - `total_price` (numeric) - Total price if confirmed
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Public read access for destinations and services
    - Private write access for bookings
*/

-- Create destinations table
CREATE TABLE IF NOT EXISTS destinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  country text NOT NULL,
  type text NOT NULL CHECK (type IN ('beach', 'city', 'country', 'resort', 'island')),
  description text NOT NULL,
  image_url text DEFAULT '',
  gallery_urls text[] DEFAULT '{}',
  best_season text DEFAULT '',
  avg_temperature text DEFAULT '',
  featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view destinations"
  ON destinations FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert destinations"
  ON destinations FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update destinations"
  ON destinations FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create travel_services table
CREATE TABLE IF NOT EXISTS travel_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id uuid REFERENCES destinations(id) ON DELETE CASCADE,
  service_type text NOT NULL CHECK (service_type IN ('private_jet', 'hotel', 'villa_rental', 'yacht', 'concierge', 'experience')),
  provider_name text NOT NULL,
  description text NOT NULL DEFAULT '',
  price_range text DEFAULT '',
  contact_email text DEFAULT '',
  contact_phone text DEFAULT '',
  website_url text DEFAULT '',
  features text[] DEFAULT '{}',
  image_url text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE travel_services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active travel services"
  ON travel_services FOR SELECT
  TO public
  USING (is_active = true);

CREATE POLICY "Authenticated users can insert travel services"
  ON travel_services FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update travel services"
  ON travel_services FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create travel_bookings table
CREATE TABLE IF NOT EXISTS travel_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  destination_id uuid REFERENCES destinations(id) ON DELETE CASCADE,
  service_id uuid REFERENCES travel_services(id) ON DELETE CASCADE,
  travel_dates text NOT NULL,
  guests_count integer DEFAULT 1 CHECK (guests_count > 0),
  special_requests text DEFAULT '',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  total_price numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE travel_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bookings"
  ON travel_bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own bookings"
  ON travel_bookings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bookings"
  ON travel_bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Add travel-related categories to advice_categories
INSERT INTO advice_categories (name, icon) VALUES
  ('Viaggi', 'plane'),
  ('Spiagge', 'umbrella'),
  ('Destinazioni', 'map-pin')
ON CONFLICT DO NOTHING;
