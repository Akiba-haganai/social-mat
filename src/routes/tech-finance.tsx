import { createFileRoute } from "@tanstack/react-router";
import { AdSlot } from "@/components/AdSlot";

export const Route = createFileRoute("/tech-finance")({
  head: () => ({
    meta: [
      { title: "Tech & Finance — CBU Corner" },
      { name: "description", content: "Side hustles, fintech tips, and tech gigs for CBU students." },
    ],
  }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-10 md:px-6">
      <h1 className="font-display text-3xl font-bold">Tech & Finance</h1>
      <p className="mt-2 text-muted-foreground">Side hustles, fintech, gigs, and tech tips for students.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card emoji="💼" title="Gigs Board" body="Freelance and part-time tech roles." />
        <Card emoji="💸" title="Money Tips" body="Budgeting, mobile money, savings." />
        <Card emoji="🚀" title="Startups" body="Student-led ventures on campus." />
        <Card emoji="🧠" title="Learn" body="Curated free resources." />
      </div>
      <AdSlot variant="banner" className="mt-8" />
    </div>
  ),
});

function Card({ emoji, title, body }: { emoji: string; title: string; body: string }) {
  return (
    <div className="rounded-xl bg-card p-5 shadow-card">
      <div className="text-2xl">{emoji}</div>
      <h3 className="mt-2 font-display font-bold">{title}</h3>
      <p className="text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
