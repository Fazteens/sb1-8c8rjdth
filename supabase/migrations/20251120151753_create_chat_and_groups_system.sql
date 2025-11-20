/*
  # Create Chat and Groups System

  1. New Tables
    - `groups`
      - `id` (uuid, primary key)
      - `name` (text) - Nome del gruppo
      - `description` (text) - Descrizione
      - `image_url` (text) - Immagine del gruppo
      - `creator_id` (uuid) - Creatrice del gruppo
      - `is_private` (boolean) - Gruppo privato o pubblico
      - `gender_restricted` (text) - 'female', 'male', or 'all'
      - `created_at` (timestamptz)

    - `group_members`
      - `id` (uuid, primary key)
      - `group_id` (uuid) - Riferimento al gruppo
      - `user_id` (uuid) - Riferimento all'utente
      - `role` (text) - 'admin', 'moderator', 'member'
      - `joined_at` (timestamptz)

    - `group_messages`
      - `id` (uuid, primary key)
      - `group_id` (uuid) - Riferimento al gruppo
      - `user_id` (uuid) - Autore del messaggio
      - `content` (text) - Contenuto del messaggio
      - `image_url` (text) - Immagine allegata
      - `created_at` (timestamptz)

    - `direct_messages`
      - `id` (uuid, primary key)
      - `sender_id` (uuid) - Mittente
      - `receiver_id` (uuid) - Destinatario
      - `content` (text) - Contenuto del messaggio
      - `image_url` (text) - Immagine allegata
      - `is_read` (boolean) - Letto o non letto
      - `created_at` (timestamptz)

    - `conversations`
      - `id` (uuid, primary key)
      - `user1_id` (uuid) - Primo utente
      - `user2_id` (uuid) - Secondo utente
      - `last_message_at` (timestamptz) - Ultimo messaggio
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can only see messages they're involved in
    - Group members can see group messages
    - Gender restrictions enforced for groups
*/

CREATE TABLE IF NOT EXISTS groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  image_url text DEFAULT '',
  creator_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  is_private boolean DEFAULT false,
  gender_restricted text DEFAULT 'all' CHECK (gender_restricted IN ('female', 'male', 'all')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS group_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid REFERENCES groups(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  role text DEFAULT 'member' CHECK (role IN ('admin', 'moderator', 'member')),
  joined_at timestamptz DEFAULT now(),
  UNIQUE(group_id, user_id)
);

CREATE TABLE IF NOT EXISTS group_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid REFERENCES groups(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  image_url text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS direct_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  image_url text DEFAULT '',
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  user2_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  last_message_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user1_id, user2_id)
);

ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE direct_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view public groups"
  ON groups
  FOR SELECT
  TO authenticated
  USING (NOT is_private OR id IN (
    SELECT group_id FROM group_members WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can create groups matching their gender"
  ON groups
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = creator_id
    AND (
      gender_restricted = 'all'
      OR (gender_restricted = 'female' AND EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'female'
      ))
      OR (gender_restricted = 'male' AND EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'male'
      ))
    )
  );

CREATE POLICY "Group creators can update their groups"
  ON groups
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = creator_id)
  WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Group creators can delete their groups"
  ON groups
  FOR DELETE
  TO authenticated
  USING (auth.uid() = creator_id);

CREATE POLICY "Anyone can view group members"
  ON group_members
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can join groups"
  ON group_members
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM groups
      WHERE id = group_id
      AND (
        gender_restricted = 'all'
        OR (gender_restricted = 'female' AND EXISTS (
          SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'female'
        ))
        OR (gender_restricted = 'male' AND EXISTS (
          SELECT 1 FROM profiles WHERE id = auth.uid() AND gender = 'male'
        ))
      )
    )
  );

CREATE POLICY "Admins can remove members"
  ON group_members
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_id = group_members.group_id
      AND user_id = auth.uid()
      AND role = 'admin'
    )
  );

CREATE POLICY "Group members can view messages"
  ON group_messages
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_id = group_messages.group_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Group members can send messages"
  ON group_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM group_members
      WHERE group_id = group_messages.group_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view their direct messages"
  ON direct_messages
  FOR SELECT
  TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can send direct messages"
  ON direct_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Receivers can mark messages as read"
  ON direct_messages
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = receiver_id)
  WITH CHECK (auth.uid() = receiver_id);

CREATE POLICY "Users can view their conversations"
  ON conversations
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

CREATE POLICY "Users can create conversations"
  ON conversations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user1_id);

CREATE INDEX IF NOT EXISTS idx_groups_creator ON groups(creator_id);
CREATE INDEX IF NOT EXISTS idx_group_members_group ON group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user ON group_members(user_id);
CREATE INDEX IF NOT EXISTS idx_group_messages_group ON group_messages(group_id);
CREATE INDEX IF NOT EXISTS idx_direct_messages_sender ON direct_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_direct_messages_receiver ON direct_messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_conversations_users ON conversations(user1_id, user2_id);

CREATE OR REPLACE FUNCTION update_conversation_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations
  SET last_message_at = NEW.created_at
  WHERE (user1_id = NEW.sender_id AND user2_id = NEW.receiver_id)
     OR (user1_id = NEW.receiver_id AND user2_id = NEW.sender_id);

  IF NOT FOUND THEN
    INSERT INTO conversations (user1_id, user2_id, last_message_at)
    VALUES (
      LEAST(NEW.sender_id, NEW.receiver_id),
      GREATEST(NEW.sender_id, NEW.receiver_id),
      NEW.created_at
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_direct_message_sent ON direct_messages;

CREATE TRIGGER on_direct_message_sent
  AFTER INSERT ON direct_messages
  FOR EACH ROW EXECUTE FUNCTION update_conversation_timestamp();
