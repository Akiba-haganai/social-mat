import { Link } from "@tanstack/react-router";
import { formatPrice } from "@/lib/marketplace";

export interface ProductCardData {
  id: string;
  name: string;
  price: number;
  currency: string;
  image_url: string | null;
  category: string;
  status?: string | null;
  shops?: { name: string; slug: string } | null;
}

export function ProductCard({ p }: { p: ProductCardData }) {
  const outOfStock = p.status && p.status !== "available";
  return (
    <Link
      to="/products/$id"
      params={{ id: p.id }}
      className="group overflow-hidden rounded-xl bg-card shadow-card transition hover:shadow-elevated"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        {p.image_url ? (
          <img
            src={p.image_url}
            alt={p.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-3xl">🛍️</div>
        )}
        <span
          className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-sm ${
            outOfStock
              ? "bg-destructive/90 text-destructive-foreground"
              : "bg-success/90 text-success-foreground"
          }`}
        >
          {outOfStock ? "Out of Stock" : "In Stock"}
        </span>
      </div>
      <div className="p-3">
        <h3 className="line-clamp-1 text-sm font-semibold text-foreground">{p.name}</h3>
        <p className="mt-1 text-base font-bold text-primary">{formatPrice(p.price, p.currency)}</p>
        {p.shops && <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{p.shops.name}</p>}
      </div>
    </Link>
  );
}
