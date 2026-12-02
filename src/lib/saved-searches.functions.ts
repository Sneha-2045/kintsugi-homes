import { api } from "@/lib/api";

export type AlertFrequency = "disabled" | "daily" | "weekly";
export type SavedSearch = {
  id: string; name: string; filters: Record<string, string>; alerts_enabled: boolean;
  alert_frequency: AlertFrequency; last_checked_at: string | null; last_match_count: number | null;
  match_count_checked_at: string | null; last_notification_at: string | null; created_at: string; criteria_hash: string;
};

export async function createSavedSearch(input: { name: string; filters: Record<string, string> }) {
  return api<{ duplicate: boolean; name: string }>("/api/saved-searches", { method: "POST", body: JSON.stringify(input) });
}
export async function listSavedSearches() {
  return (await api<{ searches: SavedSearch[] }>("/api/saved-searches")).searches;
}
export async function editSavedSearch(input: { id: string; name?: string; filters?: Record<string, string>; alertFrequency?: AlertFrequency }) {
  return api<{ success: boolean }>(`/api/saved-searches/${encodeURIComponent(input.id)}`, { method: "PATCH", body: JSON.stringify(input) });
}
export async function removeSavedSearch(input: { id: string }) {
  return api<{ success: boolean }>(`/api/saved-searches/${encodeURIComponent(input.id)}`, { method: "DELETE" });
}
