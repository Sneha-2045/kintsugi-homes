import { ConciergeEvent } from "./models.ts";

export async function recordConciergeEvent(
  kind: "session" | "search" | "recommendation" | "click" | "save" | "enquiry",
  data: Record<string, unknown> = {},
) {
  try {
    await ConciergeEvent.create({ kind, ...data, expiresAt: new Date(Date.now() + 90 * 86400000) });
  } catch {
    // Analytics must never prevent a user action.
  }
}
