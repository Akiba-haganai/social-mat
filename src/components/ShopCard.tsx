import { Link } from "@tanstack/react-router";
import { VerifiedBadge } from "./VerifiedBadge";

export interface ShopCardData {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  logo_url: string | null;
  cover_url: string | null;
  is_verified?: boolean | null;
}

export function ShopCard({ s }: { s: ShopCardData }) {
  return (
    <Link
      to="/shops/$slug"
      params={{ slug: s.slug }}
      className="group block overflow-hidden rounded-xl bg-card shadow-card transition hover:shadow-elevated"
    >
      <div className="relative h-24 overflow-hidden bg-hero">
        {s.cover_url && (
          <img src={s.cover_url} alt="" loading="lazy" className="h-full w-full object-cover opacity-90" />
        )}
      </div>
      <div className="-mt-6 px-3 pb-3">
        <div className="grid h-12 w-12 place-items-center overflow-hidden rounded-xl border-4 border-card bg-secondary text-lg font-bold text-primary">
          {s.logo_url ? <img src={s.logo_url} alt="" className="h-full w-full object-cover" /> : s.name[0]?.toUpperCase()}
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          <h3 className="line-clamp-1 font-display font-semibold text-foreground">{s.name}</h3>
          {s.is_verified && <VerifiedBadge />}
        </div>
        {s.tagline && <p className="line-clamp-1 text-xs text-muted-foreground">{s.tagline}</p>}
      </div>
    </Link>
  );
}
