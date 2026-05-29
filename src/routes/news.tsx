import { createFileRoute } from "@tanstack/react-router";
import { AdSlot } from "@/components/AdSlot";
import { Newspaper, GraduationCap, Wallet, Megaphone } from "lucide-react";

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "News & Tips — CBU Corner" },
      { name: "description", content: "Campus announcements, student tips, scholarship & finance updates for CBU students." },
    ],
  }),
  component: News,
});

function News() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-6 md:py-10">
      <h1 className="font-display text-3xl font-bold">News &amp; Tips</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Stay updated on campus announcements, exam tips, scholarships, and money advice.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Card icon={Megaphone} title="Campus Announcements" body="Official updates from CBU and student leadership." />
        <Card icon={GraduationCap} title="Study Tips" body="Crowd-sourced advice for exams, projects & internships." />
        <Card icon={Wallet} title="Money & Finance" body="Side hustles, scholarships, and student finance hacks." />
        <Card icon={Newspaper} title="Student Stories" body="Wins, opportunities, and stories from your peers." />
      </div>

      <div className="mt-8 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
        <p className="font-display text-lg font-semibold">Coming soon</p>
        <p className="mt-1 text-sm text-muted-foreground">
          We're curating verified news and tips. Have something to share? Post it on the Campus Feed.
        </p>
      </div>

      <AdSlot variant="banner" className="mt-8" />
    </div>
  );
}

function Card({ icon: Icon, title, body }: { icon: typeof Newspaper; title: string; body: string }) {
  return (
    <div className="rounded-xl bg-card p-5 shadow-card transition hover:shadow-elevated">
      <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3 font-display font-bold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
