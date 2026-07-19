import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Send, Loader2, User, Bot } from "lucide-react";
import { askCopilot } from "@/lib/copilot.functions";

interface CopilotPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Msg = { role: "user" | "assistant"; text: string };

const prompts = [
  "Summarize the top 3 crime patterns this week in Bengaluru City.",
  "Which open FIRs match the Koramangala vehicle-theft MO?",
  "Suggest next investigative steps for the UPI phishing cluster in Mysuru.",
];

export function CopilotPanel({ open, onOpenChange }: CopilotPanelProps) {
  const ask = useServerFn(askCopilot);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Namma Kavacha Copilot ready. Ask about patterns, similar cases, or suggested next steps for any FIR.",
    },
  ]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setBusy(true);
    try {
      const res = await ask({ data: { question: text } });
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
      <SheetContent
        side="right"
        className="w-full sm:max-w-md flex flex-col p-0 glass-panel border-l border-border"
      >
        <SheetHeader className="p-4 border-b border-border">
          <SheetTitle className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/20 text-primary">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="gradient-text">AI Copilot</span>
            <Badge variant="secondary" className="ml-auto text-[10px]">Beta</Badge>
          </SheetTitle>
          <SheetDescription className="text-xs">
            Investigative reasoning · similar-case discovery · next-step recommendations
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                  m.role === "user"
                    ? "bg-accent/20 text-accent"
                    : "bg-primary/20 text-primary"
                }`}
              >
                {m.role === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
              </div>
              <div
                className={`rounded-lg px-3 py-2 text-sm max-w-[85%] whitespace-pre-wrap leading-relaxed ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/60 text-foreground border border-border"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Copilot reasoning…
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
              placeholder="Ask about a case, pattern, or officer workload…"
              rows={2}
              className="resize-none bg-input/60"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            <Button
              onClick={() => send(input)}
              disabled={busy || !input.trim()}
              size="icon"
              className="shrink-0 h-auto"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
