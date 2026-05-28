import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRoles } from "@/hooks/use-role";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ShieldCheck, Star, Users, Store, Package, MessageSquare, Flag, EyeOff, Eye } from "lucide-react";
import { VerifiedBadge } from "@/components/VerifiedBadge";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminPage,
});

function AdminPage() {
  const { isAdmin, loading } = useRoles();
  const qc = useQueryClient();

  const bootstrap = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("bootstrap_first_admin");
      if (error) throw error;
      return data;
    },
    onSuccess: (ok) => {
      if (ok) {
        toast.success("You are now admin");
        qc.invalidateQueries({ queryKey: ["my-roles"] });
      } else toast.error("An admin already exists. Ask them to grant you the role.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (loading) return <p className="p-6 text-sm text-muted-foreground">Loading…</p>;

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-card">
          <ShieldCheck className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-2 font-display text-xl font-bold">Admin access</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            If you're the site owner and no admin exists yet, claim it now.
          </p>
          <Button className="mt-4" onClick={() => bootstrap.mutate()} disabled={bootstrap.isPending}>
            {bootstrap.isPending ? "Claiming…" : "Claim admin"}
          </Button>
        </div>
      </div>
    );
  }

  return <AdminDashboard />;
}

function AdminDashboard() {
  const qc = useQueryClient();

  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [users, shops, products, posts, msgs, pending] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("shops").select("*", { count: "exact", head: true }),
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("posts").select("*", { count: "exact", head: true }),
        supabase.from("messages").select("*", { count: "exact", head: true }),
        supabase.from("shops").select("*", { count: "exact", head: true }).eq("verification_status", "pending"),
      ]);
      return {
        users: users.count ?? 0,
        shops: shops.count ?? 0,
        products: products.count ?? 0,
        posts: posts.count ?? 0,
        messages: msgs.count ?? 0,
        pending: pending.count ?? 0,
      };
    },
  });

  const { data: shops } = useQuery({
    queryKey: ["admin-shops"],
    queryFn: async () => {
      const { data } = await supabase
        .from("shops")
        .select("id,slug,name,logo_url,is_featured,is_verified,verification_status,created_at")
        .order("verification_status", { ascending: true })
        .order("created_at", { ascending: false })
        .limit(100);
      return data ?? [];
    },
  });

  type ShopPatch = { is_verified?: boolean; verification_status?: "unverified" | "pending" | "verified" | "rejected"; is_featured?: boolean };
  const updateShop = useMutation({
    mutationFn: async (vars: { id: string; patch: ShopPatch }) => {
      const { error } = await supabase.from("shops").update(vars.patch).eq("id", vars.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Updated");
      qc.invalidateQueries({ queryKey: ["admin-shops"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      qc.invalidateQueries({ queryKey: ["shops", "all"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const cards = [
    { label: "Users", value: stats?.users, icon: Users },
    { label: "Shops", value: stats?.shops, icon: Store },
    { label: "Products", value: stats?.products, icon: Package },
    { label: "Posts", value: stats?.posts, icon: MessageSquare },
    { label: "Messages", value: stats?.messages, icon: MessageSquare },
    { label: "Pending verify", value: stats?.pending, icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-10">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-6 w-6 text-primary" />
        <h1 className="font-display text-3xl font-bold">Admin</h1>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Manage shops, verifications, and view stats.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-border bg-card p-4 shadow-card">
            <c.icon className="h-4 w-4 text-muted-foreground" />
            <p className="mt-1 text-2xl font-bold">{c.value ?? "—"}</p>
            <p className="text-xs text-muted-foreground">{c.label}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 font-display text-xl font-bold">Shops</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase text-muted-foreground">
            <tr>
              <th className="p-2 text-left">Shop</th>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-left">Featured</th>
              <th className="p-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shops?.map((s) => (
              <tr key={s.id} className="border-t border-border">
                <td className="p-2">
                  <Link to="/shops/$slug" params={{ slug: s.slug }} className="flex items-center gap-2">
                    <div className="grid h-8 w-8 place-items-center overflow-hidden rounded-md bg-secondary text-xs font-bold text-primary">
                      {s.logo_url ? <img src={s.logo_url} alt="" className="h-full w-full object-cover" /> : s.name[0]}
                    </div>
                    <span className="font-medium">{s.name}</span>
                    {s.is_verified && <VerifiedBadge />}
                  </Link>
                </td>
                <td className="p-2">
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{s.verification_status}</span>
                </td>
                <td className="p-2">{s.is_featured ? <Star className="h-4 w-4 fill-primary text-primary" /> : "—"}</td>
                <td className="p-2 text-right">
                  <div className="flex flex-wrap justify-end gap-1">
                    {s.verification_status !== "verified" && (
                      <Button size="sm" variant="outline"
                        onClick={() => updateShop.mutate({ id: s.id, patch: { is_verified: true, verification_status: "verified" } })}>
                        Verify
                      </Button>
                    )}
                    {s.verification_status === "pending" && (
                      <Button size="sm" variant="ghost"
                        onClick={() => updateShop.mutate({ id: s.id, patch: { verification_status: "rejected" } })}>
                        Reject
                      </Button>
                    )}
                    {s.is_verified && (
                      <Button size="sm" variant="ghost"
                        onClick={() => updateShop.mutate({ id: s.id, patch: { is_verified: false, verification_status: "unverified" } })}>
                        Unverify
                      </Button>
                    )}
                    <Button size="sm" variant={s.is_featured ? "secondary" : "outline"}
                      onClick={() => updateShop.mutate({ id: s.id, patch: { is_featured: !s.is_featured } })}>
                      {s.is_featured ? "Unfeature" : "Feature"}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ReportsQueue />
    </div>
  );
}

interface ReportRow {
  id: string;
  post_id: string;
  reporter_id: string;
  reason: string;
  status: "pending" | "reviewed" | "dismissed";
  created_at: string;
  posts: { id: string; body: string; is_hidden: boolean; author_id: string } | null;
}

function ReportsQueue() {
  const qc = useQueryClient();
  const { data: reports } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: async () => {
      const { data } = await supabase
        .from("post_reports")
        .select("id,post_id,reporter_id,reason,status,created_at,posts(id,body,is_hidden,author_id)")
        .order("status", { ascending: true })
        .order("created_at", { ascending: false })
        .limit(100);
      return (data ?? []) as unknown as ReportRow[];
    },
  });

  const setReport = useMutation({
    mutationFn: async (v: { id: string; status: ReportRow["status"] }) => {
      const { error } = await supabase.from("post_reports").update({ status: v.status }).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Updated"); qc.invalidateQueries({ queryKey: ["admin-reports"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const hidePost = useMutation({
    mutationFn: async (v: { postId: string; hide: boolean }) => {
      const { error } = await supabase.from("posts").update({ is_hidden: v.hide }).eq("id", v.postId);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Post updated"); qc.invalidateQueries({ queryKey: ["admin-reports"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <>
      <h2 className="mt-10 flex items-center gap-2 font-display text-xl font-bold">
        <Flag className="h-5 w-5 text-primary" /> Reports queue
      </h2>
      <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase text-muted-foreground">
            <tr>
              <th className="p-2 text-left">Post</th>
              <th className="p-2 text-left">Reason</th>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports?.map((r) => (
              <tr key={r.id} className="border-t border-border align-top">
                <td className="max-w-xs p-2">
                  <p className="line-clamp-3 text-sm">{r.posts?.body ?? "(deleted)"}</p>
                  {r.posts?.is_hidden && <span className="mt-1 inline-block rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-semibold text-destructive">Hidden</span>}
                </td>
                <td className="max-w-xs p-2 text-xs text-muted-foreground">{r.reason}</td>
                <td className="p-2"><span className="rounded-full bg-muted px-2 py-0.5 text-xs">{r.status}</span></td>
                <td className="p-2 text-right">
                  <div className="flex flex-wrap justify-end gap-1">
                    {r.posts && !r.posts.is_hidden && (
                      <Button size="sm" variant="outline" onClick={() => hidePost.mutate({ postId: r.post_id, hide: true })}>
                        <EyeOff className="mr-1 h-3 w-3" /> Hide
                      </Button>
                    )}
                    {r.posts?.is_hidden && (
                      <Button size="sm" variant="ghost" onClick={() => hidePost.mutate({ postId: r.post_id, hide: false })}>
                        <Eye className="mr-1 h-3 w-3" /> Unhide
                      </Button>
                    )}
                    {r.status === "pending" && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => setReport.mutate({ id: r.id, status: "reviewed" })}>Mark reviewed</Button>
                        <Button size="sm" variant="ghost" onClick={() => setReport.mutate({ id: r.id, status: "dismissed" })}>Dismiss</Button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {reports && reports.length === 0 && (
              <tr><td colSpan={4} className="p-6 text-center text-sm text-muted-foreground">No reports yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
