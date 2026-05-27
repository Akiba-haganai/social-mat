import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PRODUCT_CATEGORIES, type ProductCategory } from "@/lib/marketplace";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/shop/products/new")({
  component: NewProduct,
});

function NewProduct() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: shop } = useQuery({
    queryKey: ["my-shop", user?.id], enabled: !!user,
    queryFn: async () => (await supabase.from("shops").select("id").eq("owner_id", user!.id).maybeSingle()).data,
  });

  const [form, setForm] = useState({ name: "", category: "other" as ProductCategory, price: "", description: "", image: null as File | null });
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !shop) { toast.error("Create a shop first"); return; }
    setLoading(true);
    try {
      let image_url: string | null = null;
      if (form.image) {
        const path = `${user.id}/${Date.now()}-${form.image.name}`;
        const { error } = await supabase.storage.from("product-images").upload(path, form.image);
        if (error) throw error;
        image_url = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
      }
      const { error } = await supabase.from("products").insert({
        shop_id: shop.id, name: form.name, category: form.category,
        price: Number(form.price), description: form.description || null, image_url,
      });
      if (error) throw error;
      toast.success("Product listed!");
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.message ?? "Failed to list product");
    } finally { setLoading(false); }
  }

  if (!shop) {
    return <p className="p-6 text-sm text-muted-foreground">Create a shop first to add products.</p>;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6 md:px-6 md:py-10">
      <h1 className="font-display text-2xl font-bold">Add a product</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div><Label>Name *</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div>
          <Label>Category</Label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })} className="block w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
            {PRODUCT_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
          </select>
        </div>
        <div><Label>Price (ZMW) *</Label><Input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
        <div><Label>Description</Label><Textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <div><Label>Image</Label><Input type="file" accept="image/*" onChange={(e) => setForm({ ...form, image: e.target.files?.[0] ?? null })} /></div>
        <Button type="submit" disabled={loading} className="w-full">{loading ? "Posting…" : "Post product"}</Button>
      </form>
    </div>
  );
}
