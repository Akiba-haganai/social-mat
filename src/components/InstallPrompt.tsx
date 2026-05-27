import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, X } from "lucide-react";

// Deferred PWA install prompt. Shows above the bottom tab bar.
// Android: uses beforeinstallprompt event. iOS: shows manual instructions.
// Dismissals are remembered for 7 days via localStorage.

const DISMISS_KEY = "cbu_install_dismissed_at";
const DISMISS_DAYS = 7;

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function isRecentlyDismissed() {
  if (typeof localStorage === "undefined") return true;
  const v = localStorage.getItem(DISMISS_KEY);
  if (!v) return false;
  const days = (Date.now() - Number(v)) / (1000 * 60 * 60 * 24);
  return days < DISMISS_DAYS;
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos() {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as Window & { MSStream?: unknown }).MSStream;
}

export function InstallPrompt() {
  const [bip, setBip] = useState<BIPEvent | null>(null);
  const [show, setShow] = useState(false);
  const [showIosTip, setShowIosTip] = useState(false);

  useEffect(() => {
    if (isStandalone() || isRecentlyDismissed()) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setBip(e as BIPEvent);
      setShow(true);
    };
    window.addEventListener("beforeinstallprompt", handler);

    // iOS has no event — show manual tip on first visit
    if (isIos()) {
      const t = setTimeout(() => setShow(true), 1500);
      return () => {
        clearTimeout(t);
        window.removeEventListener("beforeinstallprompt", handler);
      };
    }

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setShow(false);
    setShowIosTip(false);
  }

  async function install() {
    if (bip) {
      await bip.prompt();
      await bip.userChoice;
      dismiss();
    } else if (isIos()) {
      setShowIosTip(true);
    }
  }

  if (!show) return null;

  return (
    <div
      className="fixed inset-x-2 z-50 lg:inset-x-auto lg:right-4 lg:max-w-sm"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 5rem)" }}
      role="dialog"
      aria-label="Install Copperbelt Corner"
    >
      <div className="rounded-2xl border border-primary/20 bg-card p-4 shadow-elevated">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Download className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="font-display text-sm font-bold">Install Copperbelt Corner</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Faster browsing, offline access & notifications.
            </p>
            {showIosTip && (
              <p className="mt-2 rounded-md bg-secondary p-2 text-xs">
                Tap the <strong>Share</strong> button in Safari, then
                <strong> "Add to Home Screen"</strong>.
              </p>
            )}
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={install}>
                {isIos() && !bip ? "How to install" : "Install"}
              </Button>
              <Button size="sm" variant="ghost" onClick={dismiss}>Not now</Button>
            </div>
          </div>
          <button onClick={dismiss} aria-label="Dismiss" className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
