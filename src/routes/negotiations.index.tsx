import { createFileRoute } from "@tanstack/react-router";
import { NegotiationInbox } from "@/components/negotiation/NegotiationInbox";
export const Route = createFileRoute("/negotiations/")({
  component: () => <NegotiationInbox mode="my" />,
});
