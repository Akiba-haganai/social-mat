// Unread message badge. Uses a localStorage "last seen" timestamp updated when
// the user opens /messages. Counts incoming messages newer than that timestamp.
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./use-auth";

const KEY = "cbu-messages-seen-at";

export function markMessagesSeen() {
  try { localStorage.setItem(KEY, new Date().toISOString()); } catch {}
}

function getSeenAt(): string {
  try {
    return localStorage.getItem(KEY) ?? new Date(Date.now() - 7 * 86400000).toISOString();
  } catch {
    return new Date(0).toISOString();
  }
}

export function useUnreadMessages() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["unread-messages", user?.id],
    enabled: !!user,
    refetchInterval: 30_000,
    queryFn: async () => {
      const since = getSeenAt();
      const { data: convs } = await supabase
        .from("conversations").select("id").limit(100);
      const ids = (convs ?? []).map((c) => c.id);
      if (ids.length === 0) return 0;
      const { count } = await supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .in("conversation_id", ids)
        .neq("sender_id", user!.id)
        .gt("created_at", since);
      return count ?? 0;
    },
  });
}
