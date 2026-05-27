import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { CategoryChips } from "@/components/CategoryChips";
import { AdSlot } from "@/components/AdSlot";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import type { ProductCategory } from "@/lib/marketplace";

export const Route = createFileRoute("/marketplace")({
  head: () => ({
    meta: [
      { title: "Marketplace — CBU Corner" },
      { name: "description", content: "Browse phones, clothes, shoes, gadgets, food, and books from CBU student sellers." },
    ],
  }),
  component: Marketplace,
});

function Marketplace() {
  const [cat, setCat] = useState<ProductCategory | "all">("all");
  const [q, setQ] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["products", cat, q],
    queryFn: async () => {
      let query = supabase
        .from("products")
        .select("id,name,price,currency,image_url,category,shops(name,slug)")
        .eq("status", "available")
        .order("created_at", { ascending: false })
        .limit(60);
      if (cat !== "all") query = query.eq("category", cat);
      if (q.trim()) query = query.ilike("name", `%${q.trim()}%`);
      const { data } = await query;
      return (data ?? []) as unknown as ProductCardData[];
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
      <h1 className="font-display text-3xl font-bold md:text-4xl">Marketplace</h1>
      <p className="mt-1 text-sm text-muted-foreground">Find what you need — from CBU students, for CBU students.</p>

      <div className="mt-4 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products…"
            className="pl-9"
          />
        </div>
        <CategoryChips value={cat} onChange={setCat} />
      </div>

      <div className="mt-6">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : data && data.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {data.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
            <AdSlot variant="banner" className="mt-8" />
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
            <p className="text-muted-foreground">No products match — try another category or search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
