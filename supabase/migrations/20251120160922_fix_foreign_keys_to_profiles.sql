/*
  # Fix Foreign Keys to Point to Profiles Table

  1. Changes
    - Drop existing foreign keys pointing to auth.users
    - Add new foreign keys pointing to profiles table
    - This allows Supabase queries to properly join with profiles
  
  2. Tables Updated
    - advice_posts: user_id now references profiles
    - conversations: user1_id and user2_id now reference profiles
    - direct_messages: sender_id and receiver_id now reference profiles
    - group_messages: user_id now references profiles
    - group_members: user_id now references profiles
    - groups: creator_id now references profiles
    - All other user_id fields now reference profiles
*/

-- advice_posts
ALTER TABLE advice_posts DROP CONSTRAINT IF EXISTS advice_posts_user_id_fkey;
ALTER TABLE advice_posts 
ADD CONSTRAINT advice_posts_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- conversations
ALTER TABLE conversations DROP CONSTRAINT IF EXISTS conversations_user1_id_fkey;
ALTER TABLE conversations DROP CONSTRAINT IF EXISTS conversations_user2_id_fkey;
ALTER TABLE conversations 
ADD CONSTRAINT conversations_user1_id_fkey 
FOREIGN KEY (user1_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE conversations 
ADD CONSTRAINT conversations_user2_id_fkey 
FOREIGN KEY (user2_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- direct_messages
ALTER TABLE direct_messages DROP CONSTRAINT IF EXISTS direct_messages_sender_id_fkey;
ALTER TABLE direct_messages DROP CONSTRAINT IF EXISTS direct_messages_receiver_id_fkey;
ALTER TABLE direct_messages 
ADD CONSTRAINT direct_messages_sender_id_fkey 
FOREIGN KEY (sender_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE direct_messages 
ADD CONSTRAINT direct_messages_receiver_id_fkey 
FOREIGN KEY (receiver_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- group_messages
ALTER TABLE group_messages DROP CONSTRAINT IF EXISTS group_messages_user_id_fkey;
ALTER TABLE group_messages 
ADD CONSTRAINT group_messages_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- group_members
ALTER TABLE group_members DROP CONSTRAINT IF EXISTS group_members_user_id_fkey;
ALTER TABLE group_members 
ADD CONSTRAINT group_members_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- groups
ALTER TABLE groups DROP CONSTRAINT IF EXISTS groups_creator_id_fkey;
ALTER TABLE groups 
ADD CONSTRAINT groups_creator_id_fkey 
FOREIGN KEY (creator_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- advice_comments
ALTER TABLE advice_comments DROP CONSTRAINT IF EXISTS advice_comments_user_id_fkey;
ALTER TABLE advice_comments 
ADD CONSTRAINT advice_comments_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- advice_likes
ALTER TABLE advice_likes DROP CONSTRAINT IF EXISTS advice_likes_user_id_fkey;
ALTER TABLE advice_likes 
ADD CONSTRAINT advice_likes_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- cart_items
ALTER TABLE cart_items DROP CONSTRAINT IF EXISTS cart_items_user_id_fkey;
ALTER TABLE cart_items 
ADD CONSTRAINT cart_items_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- orders
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_user_id_fkey;
ALTER TABLE orders 
ADD CONSTRAINT orders_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- reviews
ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_user_id_fkey;
ALTER TABLE reviews 
ADD CONSTRAINT reviews_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
