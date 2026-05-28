
-- 1. Hide flag on posts
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS is_hidden boolean NOT NULL DEFAULT false;

-- Tighten public read: only non-hidden posts visible to anon; author and admin still see all
DROP POLICY IF EXISTS posts_public_read ON public.posts;
CREATE POLICY posts_public_read ON public.posts
  FOR SELECT TO anon, authenticated
  USING (is_hidden = false OR auth.uid() = author_id OR public.has_role(auth.uid(), 'admin'));

-- Admins can update any post (to hide/unhide)
CREATE POLICY posts_admin_update ON public.posts
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 2. Comments
CREATE TABLE IF NOT EXISTS public.post_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  author_id uuid NOT NULL,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 500),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_post_comments_post ON public.post_comments(post_id, created_at);

GRANT SELECT ON public.post_comments TO anon;
GRANT SELECT, INSERT, DELETE ON public.post_comments TO authenticated;
GRANT ALL ON public.post_comments TO service_role;

ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY post_comments_public_read ON public.post_comments FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY post_comments_self_insert ON public.post_comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id);
CREATE POLICY post_comments_self_delete ON public.post_comments FOR DELETE TO authenticated USING (auth.uid() = author_id OR public.has_role(auth.uid(), 'admin'));

-- 3. Reports
CREATE TABLE IF NOT EXISTS public.post_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  reporter_id uuid NOT NULL,
  reason text NOT NULL CHECK (char_length(reason) BETWEEN 1 AND 300),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','reviewed','dismissed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (post_id, reporter_id)
);
CREATE INDEX IF NOT EXISTS idx_post_reports_status ON public.post_reports(status, created_at DESC);

GRANT SELECT, INSERT ON public.post_reports TO authenticated;
GRANT ALL ON public.post_reports TO service_role;

ALTER TABLE public.post_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY post_reports_self_insert ON public.post_reports
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY post_reports_admin_read ON public.post_reports
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY post_reports_self_read ON public.post_reports
  FOR SELECT TO authenticated USING (auth.uid() = reporter_id);
CREATE POLICY post_reports_admin_update ON public.post_reports
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4. Storage policies for post-media bucket (uploads scoped to user's own folder: <user_id>/...)
CREATE POLICY "post_media_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'post-media');
CREATE POLICY "post_media_user_insert" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'post-media' AND auth.uid()::text = (storage.foldername(name))[1]
  );
CREATE POLICY "post_media_user_delete" ON storage.objects
  FOR DELETE TO authenticated USING (
    bucket_id = 'post-media' AND auth.uid()::text = (storage.foldername(name))[1]
  );
