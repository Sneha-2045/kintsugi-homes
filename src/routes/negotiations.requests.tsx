import { createFileRoute } from "@tanstack/react-router";
import { NegotiationInbox } from "@/components/negotiation/NegotiationInbox";
export const Route = createFileRoute("/negotiations/requests")({
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
  component: () => <NegotiationInbox mode="requests" />,
});
