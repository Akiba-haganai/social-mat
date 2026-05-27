// Strict PWA registration: never activates inside Lovable preview, iframes, or localhost.
// Auto-unregisters any stale service workers in those contexts.

export function setupPwa() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  const host = window.location.hostname;
  const inIframe = (() => {
    try { return window.self !== window.top; } catch { return true; }
  })();

  const isPreview =
    inIframe ||
    host === "localhost" ||
    host.startsWith("127.") ||
    host.includes("id-preview--") ||
    host.includes("preview--") ||
    host.includes("lovableproject.com") ||
    host.includes("lovableproject-dev.com");

  if (isPreview) {
    // Unregister anything left over from a previous build
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((r) => r.unregister());
    }).catch(() => {});
    return;
  }

  // Lazy-load workbox-window only on real domains
  import("workbox-window").then(({ Workbox }) => {
    const wb = new Workbox("/sw.js");
    wb.register().catch(() => {});
  }).catch(() => {});
}
