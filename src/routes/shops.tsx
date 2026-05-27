import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ShopCard, type ShopCardData } from "@/components/ShopCard";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/shops")({
  head: () => ({
    meta: [
      { title: "Shops — CBU Corner" },
      { name: "description", content: "Browse all student and vendor shops on Copperbelt Corner." },
    ],
  }),
  component: ShopsList,
});

function ShopsList() {
  const { data } = useQuery({
    queryKey: ["shops", "all"],
    queryFn: async () => {
      const { data } = await supabase.from("shops").select("id,slug,name,tagline,logo_url,cover_url,is_verified,is_featured").order("is_featured", { ascending: false }).order("is_verified", { ascending: false }).order("created_at", { ascending: false });
      return (data ?? []) as ShopCardData[];
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold md:text-4xl">All Shops</h1>
          <p className="mt-1 text-sm text-muted-foreground">Independent sellers from Copperbelt University.</p>
        </div>
        <Button asChild><Link to="/shop/new"><Plus className="mr-1 h-4 w-4" />Open shop</Link></Button>
      </div>

      <div className="mt-6">
        {data && data.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {data.map((s) => <ShopCard key={s.id} s={s} />)}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
            <p className="text-muted-foreground">No shops yet. Be the first!</p>
          </div>
        )}
      </div>
    </div>
  );
}
