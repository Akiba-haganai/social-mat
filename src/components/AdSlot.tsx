// Non-intrusive AdSense slot. Reserves layout space (prevents CLS) and is
// clearly labelled "Sponsored". Replace the inner block with the real
// <ins class="adsbygoogle"/> snippet once your AdSense account is approved.
// Publisher: ca-pub-4893434549944353 (meta tag declared in __root.tsx).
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
      className={`relative flex items-center justify-center rounded-xl border border-dashed border-primary/30 bg-secondary/50 text-xs text-muted-foreground ${sizes[variant]} ${className}`}
      aria-label="Sponsored content"
    >
      <span className="absolute left-2 top-1 rounded-md bg-card px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        Sponsored
      </span>
      <span>Ad space</span>
    </div>
  );
}
