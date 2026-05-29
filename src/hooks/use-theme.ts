// Theme management — light/dark with localStorage persistence.
// Dark class is toggled on <html> so all `dark:` variants and CSS vars cascade.
// Note: localStorage only; per-user Supabase sync can be added later by
// reading/writing a `theme` column on `profiles`.
import { useEffect, useState, useCallback } from "react";

type Theme = "light" | "dark";
const KEY = "cbu-theme";

function getInitial(): Theme {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem(KEY) as Theme | null;
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function apply(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

export function initTheme() {
  if (typeof document === "undefined") return;
  apply(getInitial());
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => getInitial());

  useEffect(() => {
    apply(theme);
    window.localStorage.setItem(KEY, theme);
  }, [theme]);

  const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
  return { theme, setTheme, toggle };
}
