import { Link } from "@tanstack/react-router";
import { ShoppingBag, Store, Map, MessageSquare, Plus } from "lucide-react";

type Tab = { to: string; label: string; icon: typeof ShoppingBag; primary?: boolean };
const TABS: Tab[] = [
  { to: "/marketplace", label: "Market", icon: ShoppingBag },
  { to: "/shops", label: "Shops", icon: Store },
  { to: "/shop/products/new", label: "Sell", icon: Plus, primary: true },
  { to: "/map", label: "Map", icon: Map },
  { to: "/messages", label: "Chat", icon: MessageSquare },
];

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
              className={
                t.primary
                  ? "mx-1 -mt-4 flex flex-col items-center justify-center rounded-2xl bg-primary py-2 text-[11px] font-semibold text-primary-foreground shadow-elevated"
                  : "flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-muted-foreground transition-colors"
              }
              activeProps={t.primary ? undefined : { className: "text-primary" }}
            >
              <t.icon className={t.primary ? "h-5 w-5" : "h-5 w-5"} />
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
