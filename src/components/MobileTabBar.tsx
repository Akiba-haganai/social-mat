import { Link } from "@tanstack/react-router";
import { Home, ShoppingBag, Store, Newspaper, User } from "lucide-react";

const TABS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/marketplace", label: "Market", icon: ShoppingBag },
  { to: "/shops", label: "Shops", icon: Store },
  { to: "/social", label: "Social", icon: Newspaper },
  { to: "/dashboard", label: "Me", icon: User },
] as const;

export function MobileTabBar() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around">
        {TABS.map((t) => (
          <li key={t.to} className="flex-1">
            <Link
              to={t.to}
              className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-muted-foreground transition-colors"
              activeProps={{ className: "text-primary" }}
            >
              <t.icon className="h-5 w-5" />
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
