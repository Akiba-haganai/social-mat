import { BadgeCheck } from "lucide-react";

export function VerifiedBadge({ className = "" }: { className?: string }) {
  return (
    <span
      title="Verified business"
      className={`inline-flex items-center gap-0.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary ${className}`}
    >
      <BadgeCheck className="h-3 w-3" />
      Verified
    </span>
  );
}
