import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase URL:', supabaseUrl);
  console.error('Supabase Key:', supabaseAnonKey ? 'Present' : 'Missing');
  throw new Error('Missing Supabase environment variables. Check .env file');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  gender: 'female' | 'male';
  created_at: string;
  updated_at: string;
};

export type AdviceCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  created_at: string;
};

export type AdvicePost = {
  id: string;
  user_id: string;
  category_id: string | null;
  title: string;
  content: string;
  image_url: string | null;
  author_name: string | null;
  likes_count: number;
  comments_count: number;
  is_published: boolean;
  target_gender: 'female' | 'male' | 'all';
  created_at: string;
  updated_at: string;
  profiles?: Profile;
  advice_categories?: AdviceCategory;
};

export type Shop = {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  logo_url: string | null;
  is_active: boolean;
  created_at: string;
};

export type Product = {
  id: string;
  shop_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  category: string;
  stock: number;
  is_available: boolean;
  average_rating: number;
  rating_count: number;
  created_at: string;
  updated_at: string;
  shops?: Shop;
};

export type EmergencyContact = {
  id: string;
  user_id: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string | null;
  priority: number;
  created_at: string;
};

export type EmergencyAlert = {
  id: string;
  user_id: string;
  location: string;
  trigger_method: string;
  trigger_word: string | null;
  status: string;
  created_at: string;
};
