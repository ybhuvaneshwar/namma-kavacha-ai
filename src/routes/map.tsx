import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { districtHotspots } from "@/lib/mock-data";
import { Layers, Crosshair, Radio } from "lucide-react";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Crime Map — Namma Kavacha" },
      { name: "description", content: "Real-time geospatial view of incidents across Karnataka." },
    ],
  }),
  component: MapPage,
});

const pins = [
  { top: "32%", left: "38%", severity: "critical", label: "Whitefield · Narcotics" },
  { top: "44%", left: "42%", severity: "high", label: "Koramangala · Vehicle theft cluster" },
  { top: "58%", left: "35%", severity: "high", label: "Mysuru · UPI ring" },
  { top: "70%", left: "28%", severity: "medium", label: "Mangaluru · Assault" },
  { top: "22%", left: "48%", severity: "medium", label: "Hubballi · ATM skimming" },
  { top: "18%", left: "62%", severity: "low", label: "Kalaburagi · Petty theft" },
  { top: "50%", left: "55%", severity: "critical", label: "Ballari · Illegal mining" },
];

const tone: Record<string, string> = {
  critical: "bg-destructive shadow-[0_0_20px_hsl(var(--destructive)/0.8)]",
  high: "bg-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.7)]",
  medium: "bg-blue-400 shadow-[0_0_14px_rgba(96,165,250,0.6)]",
  low: "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.5)]",
};

function MapPage() {
  return (
    <AppShell eyebrow="Geospatial" title="Statewide Crime Map">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Crime Map"
          description="Live incident geography across Karnataka. Heat overlays derive from the last 24 hours."
          actions={
            <>
              <Button variant="outline" size="sm"><Layers className="mr-1.5 h-4 w-4" /> Layers</Button>
              <Button variant="outline" size="sm"><Crosshair className="mr-1.5 h-4 w-4" /> Focus</Button>
              <Button size="sm" className="bg-primary text-primary-foreground"><Radio className="mr-1.5 h-4 w-4" /> Live feed</Button>
            </>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Card className="glass-panel relative overflow-hidden h-[560px]">
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 40% 45%, oklch(0.32 0.09 258 / 0.5), transparent 50%), radial-gradient(circle at 55% 55%, oklch(0.4 0.12 200 / 0.35), transparent 55%), linear-gradient(135deg, oklch(0.14 0.03 258), oklch(0.1 0.02 258))",
              }}
            />
            <svg className="absolute inset-0 h-full w-full opacity-20" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
            {/* Karnataka silhouette-ish blob */}
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path
                d="M25,15 Q45,10 60,18 Q78,22 82,40 Q85,55 75,68 Q68,80 50,82 Q32,84 22,72 Q15,58 18,42 Q20,25 25,15 Z"
                fill="oklch(0.25 0.05 258 / 0.4)"
                stroke="oklch(0.6 0.18 220 / 0.6)"
                strokeWidth="0.3"
              />
            </svg>

            {pins.map((p, i) => (
              <div key={i} className="absolute" style={{ top: p.top, left: p.left }}>
                <div className={`h-3 w-3 rounded-full ${tone[p.severity]} animate-pulse`} />
                <div className="pointer-events-none absolute left-4 top-0 whitespace-nowrap rounded border border-border/60 bg-background/80 px-2 py-0.5 text-[10px] backdrop-blur">
                  {p.label}
                </div>
              </div>
            ))}

            <div className="absolute bottom-4 left-4 flex gap-3 rounded-md border border-border/60 bg-background/70 px-3 py-2 text-[11px] backdrop-blur">
              {[
                ["Critical", "critical"],
                ["High", "high"],
                ["Medium", "medium"],
                ["Low", "low"],
              ].map(([label, key]) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${tone[key]}`} />
                  {label}
                </div>
              ))}
            </div>
          </Card>

          <Card className="glass-panel p-4">
            <h3 className="text-sm font-semibold">District Hotspots</h3>
            <p className="text-xs text-muted-foreground">Ranked by active cases (24h)</p>
            <div className="mt-4 space-y-3">
              {districtHotspots.map((d) => (
                <div key={d.district} className="flex items-center justify-between rounded-md border border-border/50 bg-muted/20 p-3">
                  <div>
                    <div className="text-sm font-medium">{d.district}</div>
                    <div className="text-[11px] text-muted-foreground">{d.cases.toLocaleString()} active cases</div>
                  </div>
                  <Badge variant="outline" className={d.change >= 0 ? "text-amber-300 border-amber-500/30" : "text-emerald-300 border-emerald-500/30"}>
                    {d.change >= 0 ? "+" : ""}{d.change}%
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
