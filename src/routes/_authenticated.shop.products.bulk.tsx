import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Papa from "papaparse";
import { PRODUCT_CATEGORIES, type ProductCategory } from "@/lib/marketplace";
import { toast } from "sonner";

const VALID_CATS = new Set(PRODUCT_CATEGORIES.map((c) => c.value));

interface Row {
  name: string;
  category: ProductCategory;
  price: number;
  description?: string;
  image_url?: string;
  _error?: string;
}

export const Route = createFileRoute("/_authenticated/shop/products/bulk")({
  component: BulkUpload,
});

function BulkUpload() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: shop } = useQuery({
    queryKey: ["my-shop", user?.id], enabled: !!user,
    queryFn: async () => (await supabase.from("shops").select("id").eq("owner_id", user!.id).maybeSingle()).data,
  });
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);

  function handleFile(file: File) {
    Papa.parse<Record<string, string>>(file, {
      header: true, skipEmptyLines: true,
      complete: (res) => {
        const parsed: Row[] = res.data.map((r) => {
          const cat = (r.category || "other").toLowerCase() as ProductCategory;
          const price = Number(r.price);
          let _error: string | undefined;
          if (!r.name?.trim()) _error = "Missing name";
          else if (!VALID_CATS.has(cat)) _error = "Invalid category";
          else if (!Number.isFinite(price) || price < 0) _error = "Invalid price";
          return {
            name: r.name?.trim() ?? "",
            category: VALID_CATS.has(cat) ? cat : "other",
            price: Number.isFinite(price) ? price : 0,
            description: r.description?.trim() || undefined,
            image_url: r.image_url?.trim() || undefined,
            _error,
          };
        });
        setRows(parsed);
      },
    });
  }

  async function submit() {
    if (!shop) return;
    const valid = rows.filter((r) => !r._error);
    if (!valid.length) { toast.error("No valid rows to import"); return; }
    setLoading(true);
    const { error } = await supabase.from("products").insert(
      valid.map((r) => ({
        shop_id: shop.id, name: r.name, category: r.category, price: r.price,
        description: r.description ?? null, image_url: r.image_url ?? null,
      }))
    );
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success(`${valid.length} products imported`); navigate({ to: "/dashboard" }); }
  }

  if (!shop) return <p className="p-6 text-sm text-muted-foreground">Create a shop first to bulk-upload.</p>;

  const validCount = rows.filter((r) => !r._error).length;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-6 md:py-10">
      <h1 className="font-display text-2xl font-bold">Bulk upload products</h1>
      <p className="mt-1 text-sm text-muted-foreground">Upload a CSV with columns: <code className="rounded bg-muted px-1">name, category, price, description, image_url</code>. Valid categories: {PRODUCT_CATEGORIES.map(c=>c.value).join(", ")}.</p>

      <div className="mt-4 rounded-xl border border-border bg-card p-4">
        <Input type="file" accept=".csv" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent("name,category,price,description,image_url\nSamsung A14,phones,3200,Brand new sealed,\nNike Air,shoes,1800,Size 9 used,\n")}`}
          download="cbu-corner-template.csv"
          className="mt-2 inline-block text-xs text-primary underline"
        >Download CSV template</a>
      </div>

      {rows.length > 0 && (
        <>
          <p className="mt-6 text-sm">{validCount} valid · {rows.length - validCount} with errors</p>
          <div className="mt-2 overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="bg-secondary text-xs uppercase text-muted-foreground">
                <tr><th className="p-2 text-left">Name</th><th className="p-2 text-left">Category</th><th className="p-2 text-right">Price</th><th className="p-2 text-left">Status</th></tr>
              </thead>
              <tbody>
                {rows.slice(0, 50).map((r, i) => (
                  <tr key={i} className={`border-t border-border ${r._error ? "bg-destructive/5" : ""}`}>
                    <td className="p-2">{r.name}</td>
                    <td className="p-2">{r.category}</td>
                    <td className="p-2 text-right">{r.price}</td>
                    <td className="p-2 text-xs">{r._error ? <span className="text-destructive">{r._error}</span> : <span className="text-success">OK</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length > 50 && <p className="p-2 text-xs text-muted-foreground">+ {rows.length - 50} more rows</p>}
          </div>
          <Button onClick={submit} disabled={loading || validCount === 0} className="mt-4">
            {loading ? "Importing…" : `Import ${validCount} products`}
          </Button>
        </>
      )}
    </div>
  );
}
