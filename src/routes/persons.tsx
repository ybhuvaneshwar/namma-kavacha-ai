import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { persons } from "@/lib/mock-data";
import { Search, UserPlus, MapPin, Link2 } from "lucide-react";

export const Route = createFileRoute("/persons")({
  head: () => ({
    meta: [
      { title: "Persons of Interest — Namma Kavacha" },
      { name: "description", content: "Risk-scored persons of interest across active investigations." },
    ],
  }),
  component: PersonsPage,
});

const statusTone: Record<string, string> = {
  Wanted: "bg-destructive/20 text-destructive-foreground border-destructive/40",
  "Under Watch": "bg-amber-500/15 text-amber-300 border-amber-500/30",
  "In Custody": "bg-primary/15 text-primary border-primary/30",
  Cleared: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

function riskColor(score: number) {
  if (score >= 85) return "text-destructive";
  if (score >= 70) return "text-amber-400";
  return "text-emerald-400";
}

function PersonsPage() {
  return (
    <AppShell eyebrow="Intelligence" title="Persons of Interest">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Persons of Interest"
          description="Risk-scored subjects across active investigations, cross-referenced with FIRs, phones, and vehicles."
          actions={
            <>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Name, alias, phone…" className="pl-9 bg-input/60 w-64" />
              </div>
              <Button size="sm" className="bg-primary text-primary-foreground"><UserPlus className="mr-1.5 h-4 w-4" /> Add subject</Button>
            </>
          }
        />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {persons.map((p) => (
            <Card key={p.id} className="glass-panel p-5 hover:border-primary/40 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12 ring-2 ring-primary/30">
                    <AvatarFallback className="bg-primary/20 text-primary font-semibold">
                      {p.name.split(" ").map((n) => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {p.alias && p.alias !== "—" ? `aka ${p.alias} · ` : ""}Age {p.age}
                    </div>
                  </div>
                </div>
                <Badge className={statusTone[p.status]}>{p.status}</Badge>
              </div>

              <div className="mt-4 flex items-end justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Risk Score</div>
                  <div className={`text-3xl font-bold ${riskColor(p.riskScore)}`}>{p.riskScore}</div>
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  <div className="flex items-center justify-end gap-1"><Link2 className="h-3 w-3" /> {p.linkedCases} linked cases</div>
                  <div className="mt-1 flex items-center justify-end gap-1"><MapPin className="h-3 w-3" /> {p.lastSeen}</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border/50 pt-3">
                {p.tags.map((t) => (
                  <span key={t} className="rounded border border-border/60 bg-muted/40 px-2 py-0.5 text-[10px]">{t}</span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
