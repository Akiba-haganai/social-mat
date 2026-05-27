// Placeholder AdSense slot. Reserve layout space to avoid CLS.
// Replace the inner div with the official <ins class="adsbygoogle" /> snippet
// once an AdSense publisher ID is approved (also update public/ads.txt).
interface AdSlotProps {
  variant?: "banner" | "inline" | "sidebar";
  className?: string;
}

export function AdSlot({ variant = "inline", className = "" }: AdSlotProps) {
  const sizes = {
    banner: "h-24 md:h-28",
    inline: "h-32 md:h-40",
    sidebar: "h-64",
  };
  return (
    <div
      className={`flex items-center justify-center rounded-xl border border-dashed border-border bg-muted/50 text-xs text-muted-foreground ${sizes[variant]} ${className}`}
      aria-label="Advertisement placeholder"
    >
      Ad space
    </div>
  );
}
