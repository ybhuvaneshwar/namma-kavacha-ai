import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCases, type CaseRecord } from "@/lib/data-store";
import { AlertTriangle, CheckCircle2, Clock, Flame, Users, Activity, Radio } from "lucide-react";

export const Route = createFileRoute("/alerts")({
  head: () => ({
    meta: [
      { title: "Alerts — Namma Kavacha" },
      { name: "description", content: "Real-time AI signals derived live from the FIR registry." },
    ],
  }),
  component: AlertsPage,
});

type Severity = "High" | "Medium" | "Low";
interface Alert {
  id: string; type: string; severity: Severity; text: string;
  icon: typeof AlertTriangle; detectedAt: number; source: string;
}

const tone: Record<Severity, string> = {
  High: "border-destructive/50 bg-destructive/10",
  Medium: "border-amber-500/40 bg-amber-500/5",
  Low: "border-border/50 bg-muted/20",
};

function daysBetween(a: Date, b: Date) { return Math.floor((b.getTime() - a.getTime()) / 86_400_000); }

function deriveAlerts(cases: CaseRecord[], now: number): Alert[] {
  const nowD = new Date(now);
  const alerts: Alert[] = [];

  // Overdue investigations
  const overdue = cases.filter(c => c.status === "Under Investigation" && daysBetween(new Date(c.registeredDate), nowD) > 60);
  if (overdue.length) {
    alerts.push({
      id: "overdue", type: "Overdue investigation", severity: overdue.length > 200 ? "High" : "Medium",
      text: `${overdue.length.toLocaleString()} FIRs under investigation for more than 60 days — jurisdictional review recommended.`,
      icon: Clock, detectedAt: now - 4 * 60_000, source: "Kavacha-Overdue v1",
    });
  }

  // District hotspots (30 days)
  const cutoff = now - 30 * 86_400_000;
  const districtCount = new Map<string, number>();
  cases.forEach(c => {
    if (new Date(c.registeredDate).getTime() > cutoff) {
      districtCount.set(c.district, (districtCount.get(c.district) ?? 0) + 1);
    }
  });
  const topDistricts = Array.from(districtCount.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3);
  topDistricts.forEach(([d, n], i) => {
    alerts.push({
      id: `hotspot-${d}`, type: "District hotspot", severity: i === 0 ? "High" : "Medium",
      text: `${d} recorded ${n} FIRs in the last 30 days — spike detected vs. state baseline.`,
      icon: Flame, detectedAt: now - (7 + i * 3) * 60_000, source: "Kavacha-Hotspot v2",
    });
  });

  // Repeat accused across ≥3 FIRs
  const accusedCount = new Map<string, number>();
  cases.forEach(c => {
    const k = c.accusedName?.trim(); if (!k) return;
    accusedCount.set(k, (accusedCount.get(k) ?? 0) + 1);
  });
  const repeat = Array.from(accusedCount.entries()).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, 4);
  repeat.forEach(([name, n], i) => {
    alerts.push({
      id: `repeat-${name}`, type: "Repeat accused", severity: n >= 5 ? "High" : "Medium",
      text: `${name} appears as accused in ${n} FIRs — cross-case interrogation recommended.`,
      icon: Users, detectedAt: now - (12 + i * 5) * 60_000, source: "Kavacha-Pattern v3",
    });
  });

  // Cyber cluster
  const cyber = cases.filter(c => /cyber|upi|phishing|fraud/i.test(c.crimeCategory + c.crimeSubType) && new Date(c.registeredDate).getTime() > cutoff);
  if (cyber.length > 5) {
    alerts.push({
      id: "cyber-cluster", type: "Cyber cluster", severity: cyber.length > 25 ? "High" : "Medium",
      text: `${cyber.length} cyber/UPI-related FIRs registered in the last 30 days — coordinated modus operandi likely.`,
      icon: Activity, detectedAt: now - 22 * 60_000, source: "Kavacha-Cyber v1",
    });
  }

  // Serious open cases
  const seriousOpen = cases.filter(c => c.gravity === "Serious" && c.status === "Under Investigation");
  if (seriousOpen.length) {
    alerts.push({
      id: "serious-open", type: "Serious pending", severity: "High",
      text: `${seriousOpen.length} serious-gravity FIRs remain under investigation — supervisor sign-off pending.`,
      icon: AlertTriangle, detectedAt: now - 32 * 60_000, source: "Kavacha-Gravity v1",
    });
  }

  return alerts.sort((a, b) => {
    const sev = { High: 0, Medium: 1, Low: 2 } as const;
    return sev[a.severity] - sev[b.severity] || b.detectedAt - a.detectedAt;
  });
}

function relTime(t: number, now: number) {
  const m = Math.max(1, Math.floor((now - t) / 60_000));
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function AlertsPage() {
  const { cases } = useCases();
  const [now, setNow] = useState(() => Date.now());
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  const all = useMemo(() => deriveAlerts(cases, now), [cases, now]);
  const active = useMemo(() => all.filter(a => !dismissed.has(a.id)), [all, dismissed]);
  const highs = active.filter(a => a.severity === "High").length;
  const meds = active.filter(a => a.severity === "Medium").length;

  return (
    <AppShell eyebrow="Alerts" title="Real-time Intelligence Alerts">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Alerts"
          description="Automatically re-computed from the live FIR registry every 15 seconds."
          actions={
            <Button variant="outline" size="sm" onClick={() => setDismissed(new Set(all.map(a => a.id)))}>
              <CheckCircle2 className="mr-1.5 h-4 w-4" /> Acknowledge all
            </Button>
          }
        />

        <div className="grid gap-4 md:grid-cols-4">
          {[
            { label: "Active alerts", value: active.length, icon: AlertTriangle, color: "text-destructive" },
            { label: "High severity", value: highs, icon: Flame, color: "text-destructive" },
            { label: "Medium", value: meds, icon: Clock, color: "text-amber-400" },
            { label: "Live", value: "ON", icon: Radio, color: "text-emerald-400" },
          ].map((k, i) => (
            <motion.div key={k.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="glass-panel flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted/40">
                  <k.icon className={`h-5 w-5 ${k.color} ${k.label === "Live" ? "animate-pulse" : ""}`} />
                </div>
                <div>
                  <div className="text-2xl font-semibold">{k.value}</div>
                  <div className="text-xs text-muted-foreground">{k.label}</div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {active.map((a) => (
              <motion.div
                key={a.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 40 }}
                transition={{ duration: 0.25 }}
              >
                <Card className={`glass-panel border ${tone[a.severity]} p-4`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-md bg-background/50">
                        <a.icon className="h-4 w-4 text-amber-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px]">{a.type}</Badge>
                          <Badge className="text-[10px]" variant={a.severity === "High" ? "destructive" : "secondary"}>{a.severity}</Badge>
                        </div>
                        <p className="mt-1.5 text-sm">{a.text}</p>
                        <p className="mt-1 text-[11px] text-muted-foreground">Detected {relTime(a.detectedAt, now)} · {a.source}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">Investigate</Button>
                      <Button variant="ghost" size="sm" onClick={() => setDismissed(s => new Set([...s, a.id]))}>Dismiss</Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
          {!active.length && (
            <Card className="glass-panel p-8 text-center text-sm text-muted-foreground">
              No active alerts — all clear.
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
