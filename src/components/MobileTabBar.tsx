import { Link } from "@tanstack/react-router";
import { Home, ShoppingBag, BookOpen, Newspaper, User, Plus } from "lucide-react";

// 5 primary tabs + floating "Create Post" FAB (jumps into the Campus Feed composer).
const TABS: ReadonlyArray<{ to: string; label: string; icon: typeof Home; exact?: boolean }> = [
  { to: "/", label: "Home", icon: Home, exact: true },
  { to: "/marketplace", label: "Shop", icon: ShoppingBag },
  { to: "/study", label: "Study", icon: BookOpen },
  { to: "/news", label: "News", icon: Newspaper },
  { to: "/dashboard", label: "Profile", icon: User },
];

export function MobileTabBar() {
  return (
    <>
      {/* Floating Create-Post FAB */}
      <Link
        to="/social"
        aria-label="Create post"
        className="fixed bottom-20 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-elevated transition-transform hover:scale-105 active:scale-95 lg:hidden"
        style={{ bottom: "calc(env(safe-area-inset-bottom) + 4.75rem)" }}
      >
        <Plus className="h-6 w-6" />
      </Link>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto flex max-w-md items-stretch justify-around">
          {TABS.map((t) => (
            <li key={t.to} className="flex-1">
              <Link
                to={t.to as never}
                activeOptions={{ exact: !!t.exact }}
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
    </>
  );
}
