/*
  # Add Gossip Counter Functions

  1. New Functions
    - increment_gossip_likes: Increment likes count for a post
    - decrement_gossip_likes: Decrement likes count for a post
    - increment_gossip_comments: Increment comments count for a post
    
  2. Security
    - Functions are accessible to authenticated users
    - Use atomic operations to prevent race conditions
*/

-- Function to increment likes count
CREATE OR REPLACE FUNCTION increment_gossip_likes(post_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE gossip_posts
  SET likes_count = likes_count + 1
  WHERE id = post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to decrement likes count
CREATE OR REPLACE FUNCTION decrement_gossip_likes(post_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE gossip_posts
  SET likes_count = GREATEST(0, likes_count - 1)
  WHERE id = post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to increment comments count
CREATE OR REPLACE FUNCTION increment_gossip_comments(post_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE gossip_posts
  SET comments_count = comments_count + 1
  WHERE id = post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
