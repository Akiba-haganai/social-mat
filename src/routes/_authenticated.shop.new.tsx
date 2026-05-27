import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/lib/marketplace";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/shop/new")({
  component: NewShop,
});

function NewShop() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", tagline: "", description: "", phone: "", whatsapp: "",
    location_text: "", lat: "", lng: "", logo: null as File | null,
  });
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      let logo_url: string | null = null;
      if (form.logo) {
        const path = `${user.id}/${Date.now()}-${form.logo.name}`;
        const { error } = await supabase.storage.from("shop-assets").upload(path, form.logo, { upsert: false });
        if (error) throw error;
        logo_url = supabase.storage.from("shop-assets").getPublicUrl(path).data.publicUrl;
      }
      const slug = slugify(form.name) + "-" + Math.random().toString(36).slice(2, 6);
      const { data, error } = await supabase.from("shops").insert({
        owner_id: user.id,
        name: form.name, slug, tagline: form.tagline || null, description: form.description || null,
        phone: form.phone || null, whatsapp: form.whatsapp || null,
        location_text: form.location_text || null,
        lat: form.lat ? Number(form.lat) : null, lng: form.lng ? Number(form.lng) : null,
        logo_url,
      }).select().single();
      if (error) throw error;
      toast.success("Shop created!");
      navigate({ to: "/shops/$slug", params: { slug: data.slug } });
    } catch (err: any) {
      toast.error(err.message ?? "Failed to create shop");
    } finally { setLoading(false); }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6 md:px-6 md:py-10">
      <h1 className="font-display text-2xl font-bold">Open your shop</h1>
      <p className="mt-1 text-sm text-muted-foreground">Tell buyers who you are and what you sell.</p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div><Label>Shop name *</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Phones & Clothes by John" /></div>
        <div><Label>Tagline</Label><Input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="Affordable smartphones & streetwear" /></div>
        <div><Label>About your shop</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+260…" /></div>
          <div><Label>WhatsApp</Label><Input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="+260…" /></div>
        </div>
        <div><Label>Location (text)</Label><Input value={form.location_text} onChange={(e) => setForm({ ...form, location_text: e.target.value })} placeholder="Riverside, near gate" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Latitude</Label><Input value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} placeholder="-12.8094" /></div>
          <div><Label>Longitude</Label><Input value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} placeholder="28.2484" /></div>
        </div>
        <div><Label>Logo</Label><Input type="file" accept="image/*" onChange={(e) => setForm({ ...form, logo: e.target.files?.[0] ?? null })} /></div>
        <Button type="submit" disabled={loading} className="w-full">{loading ? "Creating…" : "Create shop"}</Button>
      </form>
    </div>
  );
}
