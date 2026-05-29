import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/marketplace";
import { MessageCircle, Phone, Store, MessageSquare } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { toast } from "sonner";

export const Route = createFileRoute("/products/$id")({
  component: ProductDetail,
});

function ProductDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("*, shops(id,name,slug,phone,whatsapp,logo_url,owner_id)")
        .eq("id", id).maybeSingle();
      if (!data) throw notFound();
      return data;
    },
  });

  if (isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading…</p>;
  if (!data) return null;
  const shop = data.shops as any;
  const wa = shop?.whatsapp?.replace(/\D/g, "");
  const msg = encodeURIComponent(`Hi! I'm interested in "${data.name}" on CBU Corner.`);

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 pb-32 pt-6 md:grid-cols-2 md:px-6 md:pb-10 md:pt-10">
      <div className="aspect-square overflow-hidden rounded-2xl bg-muted shadow-card">
        {data.image_url ? (
          <img src={data.image_url} alt={data.name} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-6xl">🛍️</div>
        )}
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-copper">{data.category}</p>
        <h1 className="mt-1 font-display text-3xl font-bold">{data.name}</h1>
        <p className="mt-2 text-3xl font-bold text-primary">{formatPrice(data.price, data.currency)}</p>
        {data.description && <p className="mt-4 whitespace-pre-line text-sm text-foreground/80">{data.description}</p>}

        {shop && (
          <Link to="/shops/$slug" params={{ slug: shop.slug }} className="mt-6 flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition hover:bg-secondary">
            <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-lg bg-secondary font-bold text-primary">
              {shop.logo_url ? <img src={shop.logo_url} alt="" className="h-full w-full object-cover" /> : <Store className="h-4 w-4" />}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold">{shop.name}</p>
              <p className="text-xs text-muted-foreground">View shop →</p>
            </div>
          </Link>
        )}

        <div className="mt-6 hidden flex-wrap gap-2 md:flex">
          <PurchaseActions data={data} shop={shop} user={user} navigate={navigate} wa={wa} msg={msg} />
        </div>

        <AdSlot variant="inline" className="mt-8 hidden md:block" />
      </div>

      {/* Sticky mobile action bar */}
      <div
        className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-border bg-background/95 p-3 backdrop-blur md:hidden"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 0.75rem)" }}
      >
        <PurchaseActions data={data} shop={shop} user={user} navigate={navigate} wa={wa} msg={msg} compact />
      </div>
    </div>
  );
}

function PurchaseActions({
  data, shop, user, navigate, wa, msg, compact = false,
}: {
  data: any; shop: any; user: any; navigate: any; wa?: string; msg: string; compact?: boolean;
}) {
  const sizeProp = compact ? "default" : "lg";
  return (
    <>
      <Button
        size={sizeProp}
        className="flex-1"
        onClick={async () => {
          if (!user) { navigate({ to: "/login" }); return; }
          if (!shop?.owner_id || shop.owner_id === user.id) return;
          const { data: existing } = await supabase
            .from("conversations")
            .select("id")
            .eq("buyer_id", user.id)
            .eq("seller_id", shop.owner_id)
            .eq("product_id", data.id)
            .maybeSingle();
          let convId = existing?.id;
          if (!convId) {
            const { data: created, error } = await supabase
              .from("conversations")
              .insert({ buyer_id: user.id, seller_id: shop.owner_id, product_id: data.id })
              .select("id").single();
            if (error || !created) { toast.error(error?.message ?? "Failed"); return; }
            convId = created.id;
            await supabase.from("messages").insert({
              conversation_id: convId, sender_id: user.id,
              body: `Hi! I'm interested in "${data.name}".`,
            });
          }
          navigate({ to: "/messages", search: { c: convId } });
        }}
      >
        <MessageSquare className="mr-2 h-4 w-4" />Message Seller
      </Button>
      {wa && (
        <Button asChild size={sizeProp} variant="outline" className="bg-success text-success-foreground hover:bg-success/90">
          <a href={`https://wa.me/${wa}?text=${msg}`} target="_blank" rel="noreferrer">
            <MessageCircle className="mr-2 h-4 w-4" />WhatsApp
          </a>
        </Button>
      )}
      {!compact && shop?.phone && (
        <Button asChild size={sizeProp} variant="outline">
          <a href={`tel:${shop.phone}`}><Phone className="mr-2 h-4 w-4" />Call</a>
        </Button>
      )}
    </>
  );
}
