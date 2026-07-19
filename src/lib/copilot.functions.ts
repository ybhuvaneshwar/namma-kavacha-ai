import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

const Input = z.object({
  question: z.string().min(1).max(2000),
  context: z.string().max(4000).optional(),
});

const SYSTEM = `You are the Namma Kavacha AI Copilot, an investigative assistant for Karnataka Police officers.
Respond concisely (max ~180 words) using markdown with short sections when useful:
- **Assessment** — 1–2 sentences
- **Suggested next steps** — 3–5 bullet points, action-oriented
- **Similar patterns** — mention analogous case types or MO if relevant
Be neutral, procedural, and never speculate about guilt. If information is insufficient, ask a targeted follow-up question instead.`;

export const askCopilot = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => Input.parse(raw))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("LOVABLE_API_KEY not configured");

    const gateway = createLovableAiGatewayProvider(key);
    const model = gateway("google/gemini-3.5-flash");

    const prompt = data.context
      ? `Case context:\n${data.context}\n\nInvestigator question:\n${data.question}`
      : data.question;

    try {
      const { text } = await generateText({
        model,
        system: SYSTEM,
        prompt,
      });
      return { text };
    } catch (err) {
      const message = err instanceof Error ? err.message : "AI request failed";
      if (message.includes("429")) {
        return { text: "", error: "AI rate limit reached. Please retry in a moment." };
      }
      if (message.includes("402")) {
        return { text: "", error: "AI credits exhausted. Please add credits in your workspace." };
      }
      return { text: "", error: message };
    }
  });
