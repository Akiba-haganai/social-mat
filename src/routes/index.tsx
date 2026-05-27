import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { ShopCard, type ShopCardData } from "@/components/ShopCard";
import { AdSlot } from "@/components/AdSlot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Search, Plus } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CBU Corner — Campus Marketplace & Lifestyle" },
      { name: "description", content: "Buy, sell, and connect across Copperbelt University. Featured shops, trending products, and student lifestyle in one place." },
    ],
  }),
  component: Home,
});

function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { data: featured } = useQuery({
    queryKey: ["home", "shops"],
    queryFn: async () => {
      const { data } = await supabase
        .from("shops").select("id,slug,name,tagline,logo_url,cover_url")
        .order("is_featured", { ascending: false }).order("created_at", { ascending: false }).limit(6);
      return (data ?? []) as ShopCardData[];
    },
  });

  const { data: trending } = useQuery({
    queryKey: ["home", "products"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products").select("id,name,price,currency,image_url,category,shops(name,slug)")
        .eq("status", "available").order("created_at", { ascending: false }).limit(8);
      return (data ?? []) as unknown as ProductCardData[];
    },
  });

  return (
    <div>
      {/* Hero */}
      <section className="bg-hero text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-20">
          <p className="text-sm font-medium uppercase tracking-widest text-primary-foreground/80">CBU Corner</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-bold leading-tight md:text-6xl">
            Your campus marketplace, social feed, and shops — in one place.
          </h1>
          <p className="mt-4 max-w-xl text-base text-primary-foreground/90 md:text-lg">
            Discover student sellers across Copperbelt University. Browse phones, clothes, food, books and more — or open your own shop in minutes.
          </p>
          <form
            onSubmit={(e) => { e.preventDefault(); navigate({ to: "/marketplace", search: q.trim() ? { q: q.trim() } as never : undefined }); }}
            className="mt-6 flex max-w-xl gap-2 rounded-2xl bg-card/95 p-2 shadow-elevated"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search phones, clothes, food…" className="border-0 bg-transparent pl-9 text-foreground focus-visible:ring-0" />
            </div>
            <Button type="submit" className="bg-primary text-primary-foreground">Search</Button>
          </form>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-card text-primary hover:bg-card/90">
              <Link to="/shop/products/new"><Plus className="mr-2 h-4 w-4" />Sell Now</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10">
              <Link to="/shop/new">Open a shop <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 md:px-6 md:py-14">
        {/* Featured shops */}
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="font-display text-2xl font-bold md:text-3xl">Featured Shops</h2>
            <Link to="/shops" className="text-sm font-medium text-primary hover:underline">See all →</Link>
          </div>
          {featured && featured.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {featured.map((s) => <ShopCard key={s.id} s={s} />)}
            </div>
          ) : (
            <EmptyCallout title="No shops yet" body="Be the first to open a shop on CBU Corner." cta={{ to: "/shop/new", label: "Open a shop" }} />
          )}
        </section>

        <AdSlot variant="banner" />

        {/* Trending products */}
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="font-display text-2xl font-bold md:text-3xl">Trending Products</h2>
            <Link to="/marketplace" className="text-sm font-medium text-primary hover:underline">Browse all →</Link>
          </div>
          {trending && trending.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {trending.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          ) : (
            <EmptyCallout title="No listings yet" body="Products posted by sellers will show up here." cta={{ to: "/marketplace", label: "Open marketplace" }} />
          )}
        </section>

        {/* Sections grid */}
        <section className="grid gap-4 md:grid-cols-3">
          <SectionCard to="/social" emoji="📰" title="Lifestyle Feed" body="Memes, sports, fashion, food, movies." />
          <SectionCard to="/study" emoji="📚" title="Study" body="Notes, past papers, study groups." />
          <SectionCard to="/tech-finance" emoji="💡" title="Tech & Finance" body="Side hustles, fintech, gigs." />
        </section>
      </div>
    </div>
  );
}

function EmptyCallout({ title, body, cta }: { title: string; body: string; cta: { to: string; label: string } }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      <Button asChild className="mt-4"><Link to={cta.to}>{cta.label}</Link></Button>
    </div>
  );
}

function SectionCard({ to, emoji, title, body }: { to: string; emoji: string; title: string; body: string }) {
  return (
    <Link to={to} className="block rounded-2xl bg-card-gradient p-6 shadow-card transition hover:shadow-elevated">
      <div className="text-3xl">{emoji}</div>
      <h3 className="mt-2 font-display text-lg font-bold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
    </Link>
  );
}
