import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useServerFn } from "@tanstack/react-start";
import { askCopilot } from "@/lib/copilot.functions";
import { useState } from "react";
import { Sparkles, Send, Bot, User } from "lucide-react";

export const Route = createFileRoute("/copilot")({
  head: () => ({
    meta: [
      { title: "AI Copilot — Namma Kavacha" },
      { name: "description", content: "Investigative AI reasoning assistant for Karnataka Police." },
    ],
  }),
  component: CopilotFull,
});

const prompts = [
  "Summarize open narcotics cases in Bengaluru with common suspects",
  "Draft a chargesheet outline for FIR/2026/BLR/00415",
  "Identify UPI fraud rings active in the last 30 days",
  "Which districts have the highest overdue investigations?",
];

interface Msg { role: "user" | "assistant"; content: string }

function CopilotFull() {
  const ask = useServerFn(askCopilot);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await ask({ data: { question: text } });
      const reply = res.error ? `⚠️ ${res.error}` : res.text || "(no response)";
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch (e) {
      setMessages([...next, { role: "assistant", content: `⚠️ ${e instanceof Error ? e.message : "Request failed"}` }]);
    } finally {
      setLoading(false);
    }
  };


  return (
    <AppShell eyebrow="AI" title="Investigative Copilot">
      <div className="space-y-6 p-6">
        <PageHeader
          title="AI Copilot"
          description="Grounded reasoning across FIRs, subjects, and intelligence artifacts. Ask anything."
        />

        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          <Card className="glass-panel flex h-[600px] flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {messages.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 glow-ring">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold gradient-text">Ask the Copilot</h3>
                  <p className="mt-1 max-w-md text-sm text-muted-foreground">
                    Pattern detection, case summarization, chargesheet drafting, jurisdictional lookups.
                  </p>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
                  {m.role === "assistant" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/20 text-primary">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}
                  <div className={`max-w-[80%] rounded-lg px-4 py-2.5 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted/40 border border-border/50"}`}>
                    {m.content}
                  </div>
                  {m.role === "user" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}
              {loading && <div className="text-xs text-muted-foreground">Thinking…</div>}
            </div>
            <div className="border-t border-border/50 p-3">
              <div className="flex gap-2">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                  placeholder="Ask Copilot…"
                  className="min-h-[52px] resize-none bg-input/60"
                />
                <Button onClick={() => send(input)} disabled={loading} className="bg-primary text-primary-foreground">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>

          <Card className="glass-panel p-4">
            <h3 className="text-sm font-semibold">Suggested prompts</h3>
            <div className="mt-3 space-y-2">
              {prompts.map((p) => (
                <button
                  key={p}
                  onClick={() => send(p)}
                  className="w-full rounded-md border border-border/50 bg-muted/20 p-3 text-left text-xs transition-colors hover:border-primary/40 hover:bg-primary/10"
                >
                  {p}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
