-- Add avatar_url column to profiles table
-- WS-005: Profile Settings Backend (Avatar + Email)

ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS avatar_url TEXT;
