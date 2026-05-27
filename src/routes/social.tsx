import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AdSlot } from "@/components/AdSlot";
import { POST_CATEGORIES, timeAgo, type PostCategory } from "@/lib/marketplace";
import { toast } from "sonner";

export const Route = createFileRoute("/social")({
  head: () => ({
    meta: [
      { title: "Lifestyle Feed — CBU Corner" },
      { name: "description", content: "Memes, sports, fashion, food, and movies from Copperbelt students." },
    ],
  }),
  component: Social,
});

function Social() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [cat, setCat] = useState<PostCategory | "all">("all");
  const [body, setBody] = useState("");
  const [postCat, setPostCat] = useState<PostCategory>("general");

  const { data: posts } = useQuery({
    queryKey: ["posts", cat],
    queryFn: async () => {
      let q = supabase.from("posts").select("*, profiles:author_id(display_name, avatar_url)").order("created_at", { ascending: false }).limit(50);
      if (cat !== "all") q = q.eq("category", cat);
      const { data } = await q;
      return data ?? [];
    },
  });

  async function submit() {
    if (!user) return;
    if (!body.trim()) return;
    const { error } = await supabase.from("posts").insert({ author_id: user.id, body: body.trim(), category: postCat });
    if (error) toast.error(error.message);
    else { setBody(""); toast.success("Posted!"); qc.invalidateQueries({ queryKey: ["posts"] }); }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 md:px-6 md:py-10">
      <h1 className="font-display text-3xl font-bold">Lifestyle Feed</h1>
      <p className="mt-1 text-sm text-muted-foreground">What's happening on campus.</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <CatBtn active={cat === "all"} onClick={() => setCat("all")}>All</CatBtn>
        {POST_CATEGORIES.map((c) => (
          <CatBtn key={c.value} active={cat === c.value} onClick={() => setCat(c.value)}>{c.label}</CatBtn>
        ))}
      </div>

      {user ? (
        <div className="mt-5 rounded-xl border border-border bg-card p-3 shadow-card">
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Share something with campus…" rows={3} />
          <div className="mt-2 flex items-center justify-between gap-2">
            <select value={postCat} onChange={(e) => setPostCat(e.target.value as PostCategory)} className="rounded-md border border-input bg-background px-2 py-1 text-sm">
              {POST_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            <Button onClick={submit} disabled={!body.trim()}>Post</Button>
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-border bg-card p-4 text-center text-sm text-muted-foreground">
          <Link to="/login" className="font-medium text-primary underline">Log in</Link> to share posts.
        </div>
      )}

      <div className="mt-6 space-y-3">
        {posts?.map((p: any, i: number) => (
          <div key={p.id}>
            <article className="rounded-xl border border-border bg-card p-4 shadow-card">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-secondary font-bold text-primary">
                  {p.profiles?.avatar_url ? <img src={p.profiles.avatar_url} alt="" className="h-full w-full object-cover" /> : (p.profiles?.display_name?.[0] ?? "?").toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{p.profiles?.display_name ?? "Anonymous"}</p>
                  <p className="text-xs text-muted-foreground">{timeAgo(p.created_at)} · {p.category}</p>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm text-foreground">{p.body}</p>
              {p.image_url && <img src={p.image_url} alt="" loading="lazy" className="mt-3 rounded-lg" />}
            </article>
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
