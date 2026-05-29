import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { useRoles } from "@/hooks/use-role";
import { useUnreadMessages } from "@/hooks/use-unread-messages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  Home, ShoppingBag, BookOpen, Newspaper, User as UserIcon,
  LogOut, ShieldCheck, Search, MessageSquare,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const NAV = [
  { to: "/", label: "Home", icon: Home, exact: true },
const NAV: ReadonlyArray<{ to: string; label: string; icon: typeof Home; exact?: boolean }> = [
  { to: "/", label: "Home", icon: Home, exact: true },
  { to: "/marketplace", label: "Shop", icon: ShoppingBag },
  { to: "/study", label: "Study", icon: BookOpen },
  { to: "/news", label: "News", icon: Newspaper },
];
  const { user } = useAuth();
  const { isAdmin } = useRoles();
  const navigate = useNavigate();
  const { data: unread = 0 } = useUnreadMessages();
  const [q, setQ] = useState("");

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-3 md:h-16 md:gap-3 md:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2 font-display text-lg font-bold text-primary">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <ShoppingBag className="h-4 w-4" />
          </span>
          <span className="hidden sm:inline">CBU Corner</span>
        </Link>

        {/* Persistent search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate({ to: "/marketplace", search: q.trim() ? ({ q: q.trim() } as never) : undefined });
          }}
          className="relative flex-1 max-w-md"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products, shops…"
            className="h-9 pl-9"
          />
        </form>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to as never}
              activeOptions={{ exact: !!n.exact }}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {n.label}
            </Link>
          ))}

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <ThemeToggle />
          {user && (
            <Button asChild variant="ghost" size="icon" aria-label="Messages" className="relative">
              <Link to="/messages">
                <MessageSquare className="h-4 w-4" />
                {unread > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-none text-destructive-foreground">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Link>
            </Button>
          )}
          {user ? (
            <>
              {isAdmin && (
                <Button asChild variant="ghost" size="icon" aria-label="Admin" className="hidden sm:inline-flex">
                  <Link to="/admin"><ShieldCheck className="h-4 w-4" /></Link>
                </Button>
              )}
              <Button asChild variant="ghost" size="icon" aria-label="Profile" className="hidden sm:inline-flex">
                <Link to="/dashboard"><UserIcon className="h-4 w-4" /></Link>
              </Button>
              <Button
                variant="ghost" size="icon" aria-label="Sign out" className="hidden sm:inline-flex"
                onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/" }); }}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button asChild size="sm" className="bg-primary text-primary-foreground hover:bg-primary-glow">
              <Link to="/login">Log in</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
