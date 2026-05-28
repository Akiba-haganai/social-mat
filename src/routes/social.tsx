// Campus Feed — student-to-student posts with images, likes, comments,
// reporting and basic client-side profanity filtering.
//
// Trust model:
// - Reading posts is public; only non-hidden posts are returned to general
//   viewers (RLS: posts_public_read).
// - Posting, liking, commenting, reporting all require auth + auth.uid()
//   ownership checks in RLS.
// - Admins hide/unhide posts and process reports from /admin.
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useRoles } from "@/hooks/use-role";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { AdSlot } from "@/components/AdSlot";
import { POST_CATEGORIES, timeAgo, type PostCategory } from "@/lib/marketplace";
import { findBannedWord } from "@/lib/moderation";
import { Heart, MessageCircle, Flag, ImagePlus, EyeOff, Loader2, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/social")({
  head: () => ({
    meta: [
      { title: "Campus Feed — CBU Corner" },
      { name: "description", content: "Memes, sports, fashion, food, and movies from Copperbelt students." },
    ],
  }),
  component: Social,
});

interface PostRow {
  id: string;
  author_id: string;
  body: string;
  category: PostCategory;
  image_url: string | null;
  is_hidden: boolean;
  created_at: string;
}

function Social() {
  const { user } = useAuth();
  const { isAdmin } = useRoles();
  const qc = useQueryClient();
  const [cat, setCat] = useState<PostCategory | "all">("all");
  const [body, setBody] = useState("");
  const [postCat, setPostCat] = useState<PostCategory>("general");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { data: posts } = useQuery({
    queryKey: ["posts", cat],
    queryFn: async () => {
      let q = supabase
        .from("posts")
        .select("id,author_id,body,category,image_url,is_hidden,created_at")
        .order("created_at", { ascending: false })
        .limit(50);
      if (cat !== "all") q = q.eq("category", cat);
      const { data } = await q;
      return (data ?? []) as PostRow[];
    },
  });

  async function submit() {
    if (!user || submitting) return;
    const text = body.trim();
    if (!text && !file) return;
    const banned = findBannedWord(text);
    if (banned) {
      toast.error(`Your post contains a blocked word ("${banned}"). Please rewrite.`);
      return;
    }
    setSubmitting(true);
    try {
      let image_url: string | null = null;
      if (file) {
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
        // path MUST start with user id — storage policy enforces this
        const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("post-media").upload(path, file, {
          contentType: file.type, upsert: false,
        });
        if (upErr) throw upErr;
        image_url = supabase.storage.from("post-media").getPublicUrl(path).data.publicUrl;
      }
      const { error } = await supabase.from("posts").insert({
        author_id: user.id, body: text, category: postCat, image_url,
      });
      if (error) throw error;
      setBody(""); setFile(null);
      toast.success("Posted!");
      qc.invalidateQueries({ queryKey: ["posts"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to post");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 md:px-6 md:py-10">
      <h1 className="font-display text-3xl font-bold">Campus Feed</h1>
      <p className="mt-1 text-sm text-muted-foreground">What's happening on campus.</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <CatBtn active={cat === "all"} onClick={() => setCat("all")}>All</CatBtn>
        {POST_CATEGORIES.map((c) => (
          <CatBtn key={c.value} active={cat === c.value} onClick={() => setCat(c.value)}>{c.label}</CatBtn>
        ))}
      </div>

      {user ? (
        <div className="mt-5 rounded-xl border border-border bg-card p-3 shadow-card">
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Share something with campus…" rows={3} maxLength={1000} />
          {file && (
            <div className="mt-2 flex items-center gap-2 rounded-md bg-secondary px-2 py-1 text-xs">
              <span className="flex-1 truncate">{file.name}</span>
              <button onClick={() => setFile(null)} aria-label="Remove image"><X className="h-3 w-3" /></button>
            </div>
          )}
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <select value={postCat} onChange={(e) => setPostCat(e.target.value as PostCategory)} className="rounded-md border border-input bg-background px-2 py-1 text-sm">
                {POST_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-input bg-background px-2 py-1 text-xs font-medium hover:bg-secondary">
                <ImagePlus className="h-4 w-4" />
                Image
                <Input type="file" accept="image/*" className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              </label>
            </div>
            <Button onClick={submit} disabled={submitting || (!body.trim() && !file)}>
              {submitting && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
              Post
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-border bg-card p-4 text-center text-sm text-muted-foreground">
          <Link to="/login" className="font-medium text-primary underline">Log in</Link> to share posts.
        </div>
      )}

      <div className="mt-6 space-y-3">
        {posts?.map((p, i) => (
          <div key={p.id}>
            <PostCard post={p} currentUserId={user?.id} isAdmin={isAdmin} />
            {(i + 1) % 5 === 0 && <div className="mt-3"><AdSlot variant="inline" /></div>}
          </div>
        ))}
        {posts && posts.length === 0 && (
          <p className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">No posts yet.</p>
        )}
      </div>
    </div>
  );
}

function CatBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`rounded-full border px-3 py-1 text-xs font-medium transition ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-secondary"}`}>{children}</button>
  );
}

function PostCard({ post, currentUserId, isAdmin }: { post: PostRow; currentUserId?: string; isAdmin: boolean }) {
  const qc = useQueryClient();
  const [showComments, setShowComments] = useState(false);

  const { data: likes } = useQuery({
    queryKey: ["post-likes", post.id],
    queryFn: async () => {
      const { count } = await supabase.from("post_likes").select("*", { count: "exact", head: true }).eq("post_id", post.id);
      const mine = currentUserId
        ? (await supabase.from("post_likes").select("user_id").eq("post_id", post.id).eq("user_id", currentUserId).maybeSingle()).data
        : null;
      return { count: count ?? 0, liked: !!mine };
    },
  });

  async function toggleLike() {
    if (!currentUserId) { toast.error("Log in to like posts"); return; }
    if (likes?.liked) {
      await supabase.from("post_likes").delete().eq("post_id", post.id).eq("user_id", currentUserId);
    } else {
      await supabase.from("post_likes").insert({ post_id: post.id, user_id: currentUserId });
    }
    qc.invalidateQueries({ queryKey: ["post-likes", post.id] });
  }

  async function reportPost() {
    if (!currentUserId) { toast.error("Log in to report"); return; }
    const reason = window.prompt("Why are you reporting this post? (max 300 chars)")?.trim();
    if (!reason) return;
    const { error } = await supabase.from("post_reports").insert({
      post_id: post.id, reporter_id: currentUserId, reason: reason.slice(0, 300),
    });
    if (error) {
      if (error.code === "23505") toast.info("You already reported this post.");
      else toast.error(error.message);
    } else toast.success("Reported. Thank you — admins will review.");
  }

  async function adminHide() {
    const { error } = await supabase.from("posts").update({ is_hidden: !post.is_hidden }).eq("id", post.id);
    if (error) toast.error(error.message);
    else { toast.success(post.is_hidden ? "Unhidden" : "Hidden"); qc.invalidateQueries({ queryKey: ["posts"] }); }
  }

  return (
    <article className={`rounded-xl border bg-card p-4 shadow-card ${post.is_hidden ? "border-destructive/40 opacity-70" : "border-border"}`}>
      <div className="flex items-center gap-2">
        <div className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-secondary text-sm font-bold text-primary">
          {post.author_id.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold">Student</p>
          <p className="text-xs text-muted-foreground">{timeAgo(post.created_at)} · {post.category}</p>
        </div>
        {post.is_hidden && (
          <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-semibold text-destructive">Hidden</span>
        )}
      </div>
      <p className="mt-3 whitespace-pre-line text-sm text-foreground">{post.body}</p>
      {post.image_url && <img src={post.image_url} alt="" loading="lazy" className="mt-3 rounded-lg" />}

      <div className="mt-3 flex items-center gap-3 border-t border-border pt-2 text-xs">
        <button onClick={toggleLike} className={`inline-flex items-center gap-1 font-medium transition ${likes?.liked ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
          <Heart className={`h-4 w-4 ${likes?.liked ? "fill-current" : ""}`} />
          {likes?.count ?? 0}
        </button>
        <button onClick={() => setShowComments((v) => !v)} className="inline-flex items-center gap-1 font-medium text-muted-foreground transition hover:text-foreground">
          <MessageCircle className="h-4 w-4" />
          Comments
        </button>
        <button onClick={reportPost} className="ml-auto inline-flex items-center gap-1 font-medium text-muted-foreground transition hover:text-destructive">
          <Flag className="h-4 w-4" />
          Report
        </button>
        {isAdmin && (
          <button onClick={adminHide} className="inline-flex items-center gap-1 font-medium text-muted-foreground transition hover:text-destructive">
            <EyeOff className="h-4 w-4" />
            {post.is_hidden ? "Unhide" : "Hide"}
          </button>
        )}
      </div>

      {showComments && <Comments postId={post.id} currentUserId={currentUserId} />}
    </article>
  );
}

interface CommentRow { id: string; author_id: string; body: string; created_at: string; }

function Comments({ postId, currentUserId }: { postId: string; currentUserId?: string }) {
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const { data: comments } = useQuery({
    queryKey: ["comments", postId],
    queryFn: async () => {
      const { data } = await supabase.from("post_comments")
        .select("id,author_id,body,created_at")
        .eq("post_id", postId)
        .order("created_at", { ascending: true })
        .limit(100);
      return (data ?? []) as CommentRow[];
    },
  });

  async function add() {
    if (!currentUserId) { toast.error("Log in to comment"); return; }
    const body = text.trim();
    if (!body || sending) return;
    const banned = findBannedWord(body);
    if (banned) { toast.error(`Blocked word: "${banned}"`); return; }
    setSending(true);
    const { error } = await supabase.from("post_comments").insert({
      post_id: postId, author_id: currentUserId, body: body.slice(0, 500),
    });
    setSending(false);
    if (error) toast.error(error.message);
    else { setText(""); qc.invalidateQueries({ queryKey: ["comments", postId] }); }
  }

  return (
    <div className="mt-3 space-y-2 border-t border-border pt-3">
      {comments?.map((c) => (
        <div key={c.id} className="flex gap-2 text-sm">
          <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-secondary text-[10px] font-bold text-primary">
            {c.author_id.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 rounded-lg bg-secondary px-3 py-1.5">
            <p className="text-xs font-semibold">Student <span className="font-normal text-muted-foreground">· {timeAgo(c.created_at)}</span></p>
            <p className="whitespace-pre-line text-sm">{c.body}</p>
          </div>
        </div>
      ))}
      {comments && comments.length === 0 && <p className="text-xs text-muted-foreground">Be the first to comment.</p>}
      {currentUserId && (
        <form onSubmit={(e) => { e.preventDefault(); add(); }} className="flex items-center gap-2">
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment…" maxLength={500} />
          <Button type="submit" size="sm" disabled={!text.trim() || sending}>Send</Button>
        </form>
      )}
    </div>
  );
}
