import { createFileRoute } from "@tanstack/react-router";
import { NegotiationInbox } from "@/components/negotiation/NegotiationInbox";
export const Route = createFileRoute("/negotiations/")({
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
  component: () => <NegotiationInbox mode="my" />,
});
