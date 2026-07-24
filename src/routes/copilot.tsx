import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useServerFn } from "@tanstack/react-start";
import { askCopilot } from "@/lib/copilot.functions";
import { buildCaseContext } from "@/lib/copilot-context";
import { useCases } from "@/lib/data-store";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Send, Bot, User, Loader2, Wand2 } from "lucide-react";

export const Route = createFileRoute("/copilot")({
  head: () => ({
    meta: [
      { title: "Kavacha AI — Namma Kavacha" },
      { name: "description", content: "Kavacha AI — investigative reasoning assistant grounded in your live FIR registry." },
    ],
  }),
  component: KavachaAIPage,
});

const prompts = [
  "Summarize the top crime patterns in the last 30 days.",
  "Which accused persons appear across multiple FIRs?",
  "Suggest next investigative steps for open cyber-fraud cases.",
  "Which districts show the sharpest spike in serious crime?",
  "Draft a chargesheet outline for the most recent serious FIR.",
];

interface Msg { role: "user" | "assistant"; content: string }

function KavachaAIPage() {
  const ask = useServerFn(askCopilot);
  const { cases } = useCases();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const context = buildCaseContext(cases, text, 20);
      const res = await ask({ data: { question: text, context } });
      const reply = res.error ? `⚠️ ${res.error}` : res.text || "(no response)";
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch (e) {
      setMessages([...next, { role: "assistant", content: `⚠️ ${e instanceof Error ? e.message : "Request failed"}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell eyebrow="AI" title="Kavacha AI">
      <div className="space-y-6 p-6">
        <PageHeader
          title={<span className="flex items-center gap-2"><span className="gradient-text">Kavacha AI</span> <Badge variant="secondary" className="text-[10px]">Live · {cases.length.toLocaleString()} FIRs</Badge></span>}
          description="Grounded reasoning across the live FIR registry — pattern detection, similar-case discovery, chargesheet drafting."
        />

        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="glass-panel flex h-[640px] flex-col">
              <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
                {messages.length === 0 && (
                  <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex h-full flex-col items-center justify-center text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 glow-ring animate-pulse">
                      <Sparkles className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold gradient-text">Ask Kavacha AI</h3>
                    <p className="mt-1 max-w-md text-sm text-muted-foreground">
                      I've indexed {cases.length.toLocaleString()} FIRs from your registry. Ask anything — I'll cite the specifics.
                    </p>
                  </motion.div>
                )}
                <AnimatePresence initial={false}>
                  {messages.map((m, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                      className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}
                    >
                      {m.role === "assistant" && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/20 text-primary">
                          <Bot className="h-4 w-4" />
                        </div>
                      )}
                      <div className={`max-w-[80%] rounded-lg px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted/40 border border-border/50"}`}>
                        {m.content}
                      </div>
                      {m.role === "user" && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
                          <User className="h-4 w-4" />
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
                {loading && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Kavacha AI reasoning over registry…
                  </motion.div>
                )}
              </div>
              <div className="border-t border-border/50 p-3">
                <div className="flex gap-2">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                    placeholder="Ask Kavacha AI…"
                    className="min-h-[52px] resize-none bg-input/60"
                  />
                  <Button onClick={() => send(input)} disabled={loading || !input.trim()} className="bg-primary text-primary-foreground">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 }}>
            <Card className="glass-panel p-4">
              <h3 className="text-sm font-semibold flex items-center gap-1.5"><Wand2 className="h-4 w-4 text-primary" /> Suggested prompts</h3>
              <div className="mt-3 space-y-2">
                {prompts.map((p) => (
                  <motion.button
                    key={p}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => send(p)}
                    disabled={loading}
                    className="w-full rounded-md border border-border/50 bg-muted/20 p-3 text-left text-xs transition-colors hover:border-primary/40 hover:bg-primary/10 disabled:opacity-50"
                  >
                    {p}
                  </motion.button>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </AppShell>
  );
}
