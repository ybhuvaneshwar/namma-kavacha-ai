import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Send, Loader2, User, Bot } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { askCopilot } from "@/lib/copilot.functions";
import { buildCaseContext } from "@/lib/copilot-context";
import { useCases } from "@/lib/data-store";

interface CopilotPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Msg = { role: "user" | "assistant"; text: string };

const prompts = [
  "Top crime patterns this week.",
  "Which open FIRs share an accused?",
  "Next steps for the latest cyber-fraud FIR.",
];

export function CopilotPanel({ open, onOpenChange }: CopilotPanelProps) {
  const ask = useServerFn(askCopilot);
  const { cases } = useCases();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      text: `Kavacha AI ready. Indexed ${cases.length.toLocaleString()} FIRs — ask about patterns, similar cases, or next steps.`,
    },
  ]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setBusy(true);
    try {
      const context = buildCaseContext(cases, text, 15);
      const res = await ask({ data: { question: text, context } });
      const reply = res.error ? `⚠️ ${res.error}` : res.text || "(no response)";
      setMessages((m) => [...m, { role: "assistant", text: reply }]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: `⚠️ ${e instanceof Error ? e.message : "Request failed"}` },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md flex flex-col p-0 glass-panel border-l border-border">
        <SheetHeader className="p-4 border-b border-border">
          <SheetTitle className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/20 text-primary">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="gradient-text">Kavacha AI</span>
            <Badge variant="secondary" className="ml-auto text-[10px]">Live · {cases.length}</Badge>
          </SheetTitle>
          <SheetDescription className="text-xs">
            Investigative reasoning grounded in your live FIR registry.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${m.role === "user" ? "bg-accent/20 text-accent" : "bg-primary/20 text-primary"}`}>
                  {m.role === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                </div>
                <div className={`rounded-lg px-3 py-2 text-sm max-w-[85%] whitespace-pre-wrap leading-relaxed ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted/60 text-foreground border border-border"}`}>
                  {m.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {busy && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Kavacha AI reasoning…
            </div>
          )}
        </div>

        <div className="border-t border-border p-3 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {prompts.map((p) => (
              <button
                key={p}
                onClick={() => send(p)}
                disabled={busy}
                className="text-[11px] rounded-full border border-border bg-muted/40 px-2.5 py-1 text-muted-foreground hover:text-foreground hover:border-primary/50 transition"
              >
                {p}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Kavacha AI…"
              rows={2}
              className="resize-none bg-input/60"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            <Button onClick={() => send(input)} disabled={busy || !input.trim()} size="icon" className="shrink-0 h-auto">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
