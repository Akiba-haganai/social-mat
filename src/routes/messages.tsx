// Buyer ↔ Seller in-app messaging. Combined inbox + thread on one route.
// Uses existing `conversations` and `messages` tables, both participant-scoped
// via RLS. Realtime is enabled on `public.messages` so live updates arrive
// without polling — RLS still gates which rows a subscriber receives.
import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { markMessagesSeen } from "@/hooks/use-unread-messages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare, Send, ArrowLeft } from "lucide-react";
import { timeAgo } from "@/lib/marketplace";

interface MessagesSearch {
  c?: string;
}

export const Route = createFileRoute("/messages")({
  validateSearch: (s: Record<string, unknown>): MessagesSearch => ({
    c: typeof s.c === "string" ? s.c : undefined,
  }),
  head: () => ({ meta: [{ title: "Messages — CBU Corner" }] }),
  component: MessagesPage,
});

interface ConversationRow {
  id: string;
  buyer_id: string;
  seller_id: string;
  product_id: string | null;
  updated_at: string;
}

interface MessageRow {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

function MessagesPage() {
  const { user, loading } = useAuth();
  const search = useSearch({ from: "/messages" });
  const [activeId, setActiveId] = useState<string | undefined>(search.c);

  useEffect(() => { if (search.c) setActiveId(search.c); }, [search.c]);
  useEffect(() => { markMessagesSeen(); }, []);

  if (loading) return <p className="p-6 text-sm text-muted-foreground">Loading…</p>;
  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-10 text-center">
        <MessageSquare className="mx-auto h-10 w-10 text-primary" />
        <p className="mt-3 font-display text-lg font-bold">Sign in to message sellers</p>
      </div>
    );
  }

  return (
    <div className="mx-auto grid h-[calc(100vh-3.5rem-5rem)] max-w-5xl grid-cols-1 md:h-[calc(100vh-4rem)] md:grid-cols-[320px_1fr] md:gap-3 md:px-4 md:py-4 lg:pb-0">
      <aside className={`${activeId ? "hidden md:block" : "block"} overflow-y-auto border-r border-border bg-card md:rounded-2xl md:border`}>
        <h1 className="border-b border-border px-4 py-3 font-display text-lg font-bold">Messages</h1>
        <ConversationList userId={user.id} activeId={activeId} onSelect={setActiveId} />
      </aside>
      <section className={`${activeId ? "block" : "hidden md:block"} flex flex-col bg-card md:rounded-2xl md:border md:border-border`}>
        {activeId ? (
          <ChatThread conversationId={activeId} userId={user.id} onBack={() => setActiveId(undefined)} />
        ) : (
          <div className="grid h-full place-items-center p-8 text-center text-sm text-muted-foreground">
            Pick a conversation to start chatting.
          </div>
        )}
      </section>
    </div>
  );
}

function ConversationList({ userId, activeId, onSelect }: { userId: string; activeId?: string; onSelect: (id: string) => void }) {
  const { data } = useQuery({
    queryKey: ["conversations", userId],
    queryFn: async () => {
      const { data } = await supabase
        .from("conversations")
        .select("id,buyer_id,seller_id,product_id,updated_at")
        .order("updated_at", { ascending: false })
        .limit(50);
      return (data ?? []) as ConversationRow[];
    },
  });

  if (!data || data.length === 0) {
    return <p className="p-6 text-sm text-muted-foreground">No conversations yet. Tap "Message Seller" on a product to start one.</p>;
  }

  return (
    <ul>
      {data.map((c) => {
        const otherId = c.buyer_id === userId ? c.seller_id : c.buyer_id;
        return (
          <li key={c.id}>
            <button
              onClick={() => onSelect(c.id)}
              className={`flex w-full items-center gap-3 border-b border-border px-4 py-3 text-left transition hover:bg-secondary ${activeId === c.id ? "bg-secondary" : ""}`}
            >
              <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {otherId.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">Conversation</p>
                <p className="truncate text-xs text-muted-foreground">{timeAgo(c.updated_at)}</p>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function ChatThread({ conversationId, userId, onBack }: { conversationId: string; userId: string; onBack: () => void }) {
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: messages } = useQuery({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      const { data } = await supabase
        .from("messages")
        .select("id,conversation_id,sender_id,body,created_at")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });
      return (data ?? []) as MessageRow[];
    },
  });

  // Live updates via Supabase Realtime — RLS gates which rows we receive.
  useEffect(() => {
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        () => qc.invalidateQueries({ queryKey: ["messages", conversationId] }),
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [conversationId, qc]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages?.length]);

  async function send() {
    const text = body.trim();
    if (!text || sending) return;
    setSending(true);
    const { error } = await supabase.from("messages").insert({
      conversation_id: conversationId, sender_id: userId, body: text,
    });
    setSending(false);
    if (!error) {
      setBody("");
      qc.invalidateQueries({ queryKey: ["messages", conversationId] });
      qc.invalidateQueries({ queryKey: ["conversations", userId] });
    }
  }

  const rendered = useMemo(() => messages ?? [], [messages]);

  return (
    <>
      <header className="flex items-center gap-2 border-b border-border px-3 py-2 md:px-4">
        <Button size="icon" variant="ghost" className="md:hidden" onClick={onBack} aria-label="Back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <p className="font-semibold">Conversation</p>
      </header>
      <div className="flex-1 space-y-2 overflow-y-auto bg-secondary/40 p-3">
        {rendered.map((m) => {
          const mine = m.sender_id === userId;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[78%] rounded-2xl px-3 py-2 text-sm shadow-sm ${mine ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-card text-foreground"}`}>
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                <p className={`mt-0.5 text-[10px] ${mine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{timeAgo(m.created_at)}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form
        onSubmit={(e) => { e.preventDefault(); send(); }}
        className="flex items-center gap-2 border-t border-border bg-card p-2"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 0.5rem)" }}
      >
        <Input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Type a message…" />
        <Button type="submit" size="icon" disabled={!body.trim() || sending} aria-label="Send">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </>
  );
}
