import { PRODUCT_CATEGORIES, type ProductCategory } from "@/lib/marketplace";

interface Props {
  value: ProductCategory | "all";
  onChange: (v: ProductCategory | "all") => void;
}

export function CategoryChips({ value, onChange }: Props) {
  return (
    <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <button
        type="button"
        onClick={() => onChange("all")}
        className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
          value === "all"
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-card text-foreground hover:bg-secondary"
        }`}
      >
        All
      </button>
      {PRODUCT_CATEGORIES.map((c) => (
        <button
          key={c.value}
          type="button"
          onClick={() => onChange(c.value)}
          className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
            value === c.value
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground hover:bg-secondary"
          }`}
        >
          <span className="mr-1">{c.emoji}</span>
          {c.label}
        </button>
      ))}
    </div>
  );
}
