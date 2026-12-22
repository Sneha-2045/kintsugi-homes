import { createHash, randomBytes } from "node:crypto";

export const conciergeCookieName = "rylestate_concierge";
export function conciergeIdentity(userId?: string, cookieHeader?: string) {
  if (userId) return { filter: { userId, "context.concierge": true }, newCookie: undefined };
  let token = cookieHeader?.split(";").map(s => s.trim())
    .find(s => s.startsWith(conciergeCookieName + "="))?.slice(conciergeCookieName.length + 1);
  let newCookie: string | undefined;
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
    token = randomBytes(32).toString("base64url");
    newCookie = token;
  }
  const visitorId = createHash("sha256").update(token).digest("hex");
  return { filter: { visitorId, "context.concierge": true }, newCookie };
}
