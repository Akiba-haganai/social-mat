import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Plus, Upload, Store, BadgeCheck } from "lucide-react";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: shop } = useQuery({
    queryKey: ["my-shop", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("shops").select("*").eq("owner_id", user!.id).maybeSingle();
      return data;
    },
  });

  const { data: products } = useQuery({
    queryKey: ["my-products", shop?.id],
    enabled: !!shop?.id,
    queryFn: async () => {
      const { data } = await supabase.from("products").select("id,name,price,currency,image_url,category,status").eq("shop_id", shop!.id).order("created_at", { ascending: false });
      return (data ?? []) as ProductCardData[];
    },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-6 md:py-10">
      <h1 className="font-display text-3xl font-bold">Dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage your shop and listings.</p>

      {!shop ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <Store className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-3 font-display text-lg font-bold">You don't have a shop yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Open one in seconds to start selling on campus.</p>
          <Button asChild className="mt-4"><Link to="/shop/new">Open my shop</Link></Button>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-card">
            <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-xl bg-secondary text-xl font-bold text-primary">
              {shop.logo_url ? <img src={shop.logo_url} alt="" className="h-full w-full object-cover" /> : shop.name[0]?.toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="font-display text-lg font-bold">{shop.name}</p>
                {shop.is_verified && <VerifiedBadge />}
              </div>
              <p className="text-xs text-muted-foreground">/{shop.slug} · {shop.verification_status}</p>
            </div>
            <Button asChild variant="outline" size="sm"><Link to="/shops/$slug" params={{ slug: shop.slug }}>View public page</Link></Button>
          </div>

          {!shop.is_verified && shop.verification_status !== "pending" && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
              <div className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Get a Verified Business badge</p>
                  <p className="text-xs text-muted-foreground">Builds trust and improves visibility in search.</p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={async () => {
                  const { error } = await supabase.from("shops").update({ verification_status: "pending" }).eq("id", shop.id);
                  if (error) toast.error(error.message);
                  else { toast.success("Verification requested"); qc.invalidateQueries({ queryKey: ["my-shop"] }); }
                }}
              >
                Request verification
              </Button>
            </div>
          )}
          {shop.verification_status === "pending" && (
            <p className="mt-3 rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground">Verification pending review by admin.</p>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            <Button asChild><Link to="/shop/products/new"><Plus className="mr-1 h-4 w-4" />Add product</Link></Button>
            <Button asChild variant="outline"><Link to="/shop/products/bulk"><Upload className="mr-1 h-4 w-4" />Bulk upload (CSV)</Link></Button>
          </div>

          <h2 className="mt-8 font-display text-xl font-bold">My listings ({products?.length ?? 0})</h2>
          {products && products.length > 0 ? (
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {products.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          ) : (
            <p className="mt-3 rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">No products yet.</p>
          )}
        </>
      )}
    </div>
  );
}
