import { useState } from "react";
import { api } from "@/lib/api";

export type ConciergeCard = {
  id: string; title: string; price: number | null; currency: string | null; location: string;
  city?: string | null; state?: string | null; country?: string | null; areaSqft?: number | null;
  address?: string | null; latitude?: number | null; longitude?: number | null;
  features?: string[]; deposit?: string | number | null; lease?: string | null; status?: string | null;
  bedrooms: number | null; bathrooms: number | null; propertyType: string | null;
  images: string[]; matchScore: number; matchReasons: string[];
};
export type ConciergeMessage = {
  role: "user" | "assistant"; content: string; properties?: ConciergeCard[];
  comparison?: { properties: ConciergeCard[]; fields: string[] } | null;
  areas?: Array<{ city: string; neighbourhood: string | null }>;
};
type ChatResponse = ConciergeMessage & { sessionId: string; semanticAvailable: boolean };
export function useAIConcierge() {
  const [messages, setMessages] = useState<ConciergeMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | undefined>(() => typeof window !== "undefined" ? sessionStorage.getItem("rylestate_concierge_session") ?? undefined : undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function restore() {
    if (!sessionId) return;
    try {
      const result = await api<{ messages: Array<{ role: "user" | "assistant"; content: string; metadata?: Partial<ConciergeMessage> }> }>("/api/ai-concierge/history/" + sessionId);
      setMessages(result.messages.map(m => ({ role: m.role, content: m.content, ...m.metadata })));
    } catch { setSessionId(undefined); sessionStorage.removeItem("rylestate_concierge_session"); }
  }
  async function send(message: string, propertyId?: string, propertyIds?: string[]) {
    if (busy || !message.trim()) return;
    setBusy(true); setError("");
    try {
      const result = await api<ChatResponse>("/api/ai-concierge/chat", {
        method: "POST", body: JSON.stringify({ message, ...(sessionId ? { sessionId } : {}), ...(propertyId ? { propertyId } : {}), ...(propertyIds ? { propertyIds } : {}) }),
      });
      setSessionId(result.sessionId); sessionStorage.setItem("rylestate_concierge_session", result.sessionId);
      setMessages(old => [...old, { role: "user", content: message }, { ...result, role: "assistant" }]);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to send message."); }
    finally { setBusy(false); }
  }
  async function clear() {
    if (busy) return;
    try {
      if (sessionId) await api("/api/ai-concierge/history/" + sessionId, { method: "DELETE" });
      setMessages([]); setSessionId(undefined); setError(""); sessionStorage.removeItem("rylestate_concierge_session");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to clear history."); }
  }
  return { messages, sessionId, busy, error, send, clear, restore };
}
