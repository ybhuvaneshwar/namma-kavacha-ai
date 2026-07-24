import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

const Input = z.object({
  question: z.string().min(1).max(2000),
  context: z.string().max(8000).optional(),
});

const SYSTEM = `You are **Kavacha AI**, the investigative reasoning assistant for Karnataka Police (Namma Kavacha platform).

You have access to the current FIR registry snapshot via the "Case context" section (when provided). Reason strictly from that context; if data is insufficient, ask ONE focused follow-up.

Respond in concise, well-structured markdown (max ~250 words):

**Assessment** — 1–2 sentence situational read.
**Findings** — 2–4 concrete bullets grounded in the provided data (cite FIR numbers, districts, accused names when present).
**Recommended next steps** — 3–5 action-oriented bullets an IO can execute today.
**Related patterns** — mention analogous MO / hotspots if visible in the data.

Rules:
- Never speculate about guilt. Use neutral, procedural language.
- Prefer specifics from the data over generic advice.
- If the user asks for a chargesheet outline, use IPC/BNS-appropriate headings without inventing sections.
- Flag data quality issues (missing fields, contradictory entries) briefly if relevant.`;

export const askCopilot = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => Input.parse(raw))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("LOVABLE_API_KEY not configured");

    const gateway = createLovableAiGatewayProvider(key);
    const model = gateway("google/gemini-3.5-flash");

    const prompt = data.context
      ? `Case context (live snapshot from FIR registry):\n${data.context}\n\nInvestigator question:\n${data.question}`
      : data.question;

    try {
      const { text } = await generateText({ model, system: SYSTEM, prompt });
      return { text };
    } catch (err) {
      const message = err instanceof Error ? err.message : "AI request failed";
      if (message.includes("429")) return { text: "", error: "Kavacha AI rate limit reached. Please retry in a moment." };
      if (message.includes("402")) return { text: "", error: "AI credits exhausted. Please add credits in your workspace." };
      return { text: "", error: message };
    }
  });
