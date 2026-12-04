export const OPEN_AI_COPILOT_EVENT = "rylestate:open-ai-copilot";

export function openAiCopilot(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(OPEN_AI_COPILOT_EVENT, {
      detail: prompt ? { prompt } : {},
    }),
  );
}
