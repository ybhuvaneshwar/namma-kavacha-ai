import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { alerts } from "@/lib/mock-data";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";

export const Route = createFileRoute("/alerts")({
  head: () => ({
    meta: [
      { title: "Alerts — Namma Kavacha" },
      { name: "description", content: "AI-generated pattern, overdue, and hotspot alerts across the state." },
    ],
  }),
  component: AlertsPage,
});

const tone: Record<string, string> = {
  High: "border-destructive/40 bg-destructive/10",
  Medium: "border-amber-500/40 bg-amber-500/5",
  Low: "border-border/50 bg-muted/20",
};

function AlertsPage() {
  return (
    <AppShell eyebrow="Alerts" title="Realtime Intelligence Alerts">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Alerts"
          description="Automated signals from pattern-detection, load-balancing, and overdue-investigation models."
          actions={<Button variant="outline" size="sm"><CheckCircle2 className="mr-1.5 h-4 w-4" /> Acknowledge all</Button>}
        />

        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: "Open alerts", value: "37", icon: AlertTriangle, color: "text-destructive" },
            { label: "Awaiting review", value: "12", icon: Clock, color: "text-amber-400" },
            { label: "Resolved (24h)", value: "48", icon: CheckCircle2, color: "text-emerald-400" },
          ].map((k) => (
            <Card key={k.label} className="glass-panel flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted/40">
                <k.icon className={`h-5 w-5 ${k.color}`} />
              </div>
              <div>
                <div className="text-2xl font-semibold">{k.value}</div>
                <div className="text-xs text-muted-foreground">{k.label}</div>
              </div>
            </Card>
          ))}
        </div>

        <div className="space-y-3">
          {[...alerts, ...alerts].map((a, i) => (
            <Card key={`${a.id}-${i}`} className={`glass-panel border ${tone[a.severity]} p-4`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-md bg-background/50">
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">{a.type}</Badge>
                      <Badge className="text-[10px]" variant={a.severity === "High" ? "destructive" : "secondary"}>{a.severity}</Badge>
                    </div>
                    <p className="mt-1.5 text-sm">{a.text}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">Detected {i * 7 + 4} min ago · Model: Kavacha-Pattern v3</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Investigate</Button>
                  <Button variant="ghost" size="sm">Dismiss</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
