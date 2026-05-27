import { createFileRoute } from "@tanstack/react-router";
import { AdSlot } from "@/components/AdSlot";

export const Route = createFileRoute("/study")({
  head: () => ({
    meta: [
      { title: "Study — CBU Corner" },
      { name: "description", content: "Notes, past papers, study groups for CBU students." },
    ],
  }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-10 md:px-6">
      <h1 className="font-display text-3xl font-bold">Study Hub</h1>
      <p className="mt-2 text-muted-foreground">Notes, past papers, and study groups — coming soon.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card emoji="📝" title="Class Notes" body="Share and discover notes by course code." />
        <Card emoji="📄" title="Past Papers" body="Crowd-sourced past exam papers." />
        <Card emoji="👥" title="Study Groups" body="Find peers for your courses." />
        <Card emoji="🎓" title="Tutoring" body="Connect with senior students." />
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
