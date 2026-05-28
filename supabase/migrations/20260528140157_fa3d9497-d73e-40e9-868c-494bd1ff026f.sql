
-- Drop the overly permissive policy
DROP POLICY IF EXISTS profiles_auth_read ON public.profiles;

-- Self-read only (admins keep access via existing profiles_admin_read policy)
CREATE POLICY profiles_self_read ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

-- Privacy toggle for phone visibility
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS show_phone boolean NOT NULL DEFAULT false;

-- Safe public view: exposes only non-sensitive columns; phone hidden unless user opted in.
-- security_invoker = true so RLS on underlying table still applies; but since this view
-- is meant to be the ONLY way to read other users' minimal info, we also grant SELECT
-- on the view and rely on the view definition (no RLS on the view itself).
-- To make the view usable across users, we use security_definer so it can bypass the
-- self-only RLS for the safe columns only.
CREATE OR REPLACE VIEW public.public_profiles
WITH (security_invoker = false) AS
SELECT
  id,
  display_name,
  avatar_url,
  bio,
  campus,
  CASE WHEN show_phone THEN phone ELSE NULL END AS phone
FROM public.profiles;

GRANT SELECT ON public.public_profiles TO anon, authenticated;
