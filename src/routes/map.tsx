import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { DataToolbar } from "@/components/app/DataToolbar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCases, type CaseRecord } from "@/lib/data-store";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Crime Map — Namma Kavacha" },
      { name: "description", content: "Geospatial view of incidents from the live FIR registry." },
    ],
  }),
  component: MapPage,
});

const statusTone: Record<string, string> = {
  "Under Investigation": "bg-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.7)]",
  "Chargesheet Filed": "bg-blue-400 shadow-[0_0_14px_rgba(96,165,250,0.6)]",
  Closed: "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.5)]",
};

function project(c: CaseRecord, bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number }) {
  const latRange = bounds.maxLat - bounds.minLat || 1;
  const lngRange = bounds.maxLng - bounds.minLng || 1;
  const left = ((c.longitude - bounds.minLng) / lngRange) * 90 + 5;
  const top = (1 - (c.latitude - bounds.minLat) / latRange) * 90 + 5;
  return { top: `${top}%`, left: `${left}%` };
}

function MapPage() {
  const { cases } = useCases();

  const bounds = useMemo(() => {
    if (!cases.length) return { minLat: 12, maxLat: 14, minLng: 77, maxLng: 78 };
    const lats = cases.map((c) => c.latitude);
    const lngs = cases.map((c) => c.longitude);
    return { minLat: Math.min(...lats), maxLat: Math.max(...lats), minLng: Math.min(...lngs), maxLng: Math.max(...lngs) };
  }, [cases]);

  const districts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of cases) map.set(c.district, (map.get(c.district) ?? 0) + 1);
    return Array.from(map.entries()).map(([district, count]) => ({ district, count })).sort((a, b) => b.count - a.count);
  }, [cases]);

  return (
    <AppShell eyebrow="Geospatial" title="Statewide Crime Map">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Crime Map"
          description={`${cases.length} incidents plotted from the current dataset. Import an Excel file to refresh the map.`}
          actions={<DataToolbar />}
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

            {cases.map((c) => {
              const pos = project(c, bounds);
              return (
                <div key={c.id} className="absolute group" style={pos}>
                  <div className={`h-2.5 w-2.5 rounded-full ${statusTone[c.status] ?? "bg-primary"} animate-pulse`} />
                  <div className="pointer-events-none absolute left-4 top-0 whitespace-nowrap rounded border border-border/60 bg-background/90 px-2 py-0.5 text-[10px] backdrop-blur opacity-0 group-hover:opacity-100 transition">
                    {c.crimeNo} · {c.district} · {c.briefFacts}
                  </div>
                </div>
              );
            })}

            <div className="absolute bottom-4 left-4 flex gap-3 rounded-md border border-border/60 bg-background/70 px-3 py-2 text-[11px] backdrop-blur">
              {Object.entries(statusTone).map(([label, tone]) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${tone}`} /> {label}
                </div>
              ))}
            </div>
          </Card>

          <Card className="glass-panel p-4">
            <h3 className="text-sm font-semibold">District Hotspots</h3>
            <p className="text-xs text-muted-foreground">Ranked by FIR count</p>
            <div className="mt-4 space-y-3">
              {districts.map((d, i) => (
                <div key={d.district} className="flex items-center justify-between rounded-md border border-border/50 bg-muted/20 p-3">
                  <div>
                    <div className="text-sm font-medium">{d.district}</div>
                    <div className="text-[11px] text-muted-foreground">{d.count} FIRs</div>
                  </div>
                  <Badge variant="outline" className="text-primary border-primary/30">#{i + 1}</Badge>
                </div>
              ))}
              {!districts.length && <div className="text-xs text-muted-foreground py-6 text-center">No data yet.</div>}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
