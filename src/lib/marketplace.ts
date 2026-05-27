export const PRODUCT_CATEGORIES = [
  { value: "phones", label: "Phones", emoji: "📱" },
  { value: "clothes", label: "Clothes", emoji: "👕" },
  { value: "shoes", label: "Shoes", emoji: "👟" },
  { value: "gadgets", label: "Gadgets", emoji: "🎧" },
  { value: "food", label: "Food", emoji: "🍔" },
  { value: "books", label: "Books", emoji: "📚" },
  { value: "other", label: "Other", emoji: "🛍️" },
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]["value"];

export const POST_CATEGORIES = [
  { value: "general", label: "General" },
  { value: "memes", label: "Memes" },
  { value: "sports", label: "Sports" },
  { value: "fashion", label: "Fashion" },
  { value: "food", label: "Food" },
  { value: "movies", label: "Movies" },
] as const;

export type PostCategory = (typeof POST_CATEGORIES)[number]["value"];

export function formatPrice(amount: number, currency = "ZMW") {
  return `${currency} ${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

export function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d`;
  return new Date(iso).toLocaleDateString();
}
