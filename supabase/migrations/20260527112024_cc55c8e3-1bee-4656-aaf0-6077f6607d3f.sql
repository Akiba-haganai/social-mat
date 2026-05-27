DROP POLICY IF EXISTS profiles_public_read ON public.profiles;
CREATE POLICY profiles_auth_read ON public.profiles
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS shops_public_read ON public.shops;
CREATE POLICY shops_auth_read ON public.shops
  FOR SELECT TO authenticated USING (true);

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;

ALTER PUBLICATION supabase_realtime DROP TABLE public.messages;
