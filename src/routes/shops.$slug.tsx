import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, MessageCircle } from "lucide-react";
import { VerifiedBadge } from "@/components/VerifiedBadge";

export const Route = createFileRoute("/shops/$slug")({
  component: ShopProfile,
});

function ShopProfile() {
  const { slug } = Route.useParams();
  const { data: shop, isLoading } = useQuery({
    queryKey: ["shop", slug],
    queryFn: async () => {
      const { data } = await supabase.from("shops").select("*").eq("slug", slug).maybeSingle();
      if (!data) throw notFound();
      return data;
    },
  });

  const { data: products } = useQuery({
    queryKey: ["shop-products", shop?.id],
    enabled: !!shop?.id,
    queryFn: async () => {
      const { data } = await supabase
        .from("products").select("id,name,price,currency,image_url,category")
        .eq("shop_id", shop!.id).order("created_at", { ascending: false });
      return (data ?? []) as ProductCardData[];
    },
  });

  if (isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading…</p>;
  if (!shop) return null;

  const wa = shop.whatsapp?.replace(/\D/g, "");

  return (
    <div>
      <div className="relative h-40 bg-hero md:h-56">
        {shop.cover_url && <img src={shop.cover_url} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="mx-auto max-w-5xl px-4 md:px-6">
        <div className="-mt-12 flex flex-wrap items-end gap-4">
          <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-2xl border-4 border-card bg-secondary text-3xl font-bold text-primary shadow-card">
            {shop.logo_url ? <img src={shop.logo_url} alt="" className="h-full w-full object-cover" /> : shop.name[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold md:text-3xl">{shop.name}</h1>
              {shop.is_verified && <VerifiedBadge />}
            </div>
            {shop.tagline && <p className="text-sm text-muted-foreground">{shop.tagline}</p>}
            {shop.location_text && (
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />{shop.location_text}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            {shop.phone && <Button asChild variant="outline"><a href={`tel:${shop.phone}`}><Phone className="mr-1 h-4 w-4" />Call</a></Button>}
            {wa && (
              <Button asChild className="bg-success text-success-foreground hover:bg-success/90">
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer"><MessageCircle className="mr-1 h-4 w-4" />WhatsApp</a>
              </Button>
            )}
          </div>
        </div>

        {shop.description && (
          <p className="mt-4 max-w-2xl text-sm text-foreground/80">{shop.description}</p>
        )}

        <h2 className="mt-10 font-display text-xl font-bold">Products</h2>
        {products && products.length > 0 ? (
          <div className="mt-3 grid grid-cols-2 gap-3 pb-10 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            This shop hasn't listed anything yet. <Link to="/marketplace" className="text-primary underline">Browse other shops</Link>.
          </p>
        )}
      </div>
    </div>
  );
}
