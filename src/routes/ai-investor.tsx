import { createFileRoute } from "@tanstack/react-router";
import { AIInvestorExperience } from "@/components/ai-investor/AIInvestorExperience";

export const Route = createFileRoute("/ai-investor")({
  head: () => ({
    meta: [
      { title: "Rylestate AI Investment Profile" },
      { name: "description", content: "Build a real-estate preference profile and explore connected Rylestate property listings." },
      { name: "robots", content: "noindex,follow" },
    ],
  }),
  component: AIInvestorExperience,
});
