import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { DataToolbar } from "@/components/app/DataToolbar";
import { AppLoader } from "@/components/app/AppLoader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCases, type CaseRecord } from "@/lib/data-store";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Crime Map — Namma Kavacha" },
      { name: "description", content: "Geospatial intelligence view of incidents from the live FIR registry." },
    ],
  }),
  component: MapPage,
});

const statusStyle: Record<string, { dot: string; ring: string; label: string }> = {
  "Under Investigation": { dot: "bg-amber-400", ring: "shadow-[0_0_14px_rgba(251,191,36,0.7)]", label: "Under Investigation" },
  "Chargesheet Filed": { dot: "bg-blue-400", ring: "shadow-[0_0_14px_rgba(96,165,250,0.6)]", label: "Chargesheet Filed" },
  Closed: { dot: "bg-emerald-400", ring: "shadow-[0_0_12px_rgba(52,211,153,0.5)]", label: "Closed" },
};

const gravityStyle: Record<string, string> = {
  Serious: "border-destructive/60 text-destructive",
  "Less Serious": "border-warning/50 text-warning",
};

function project(c: CaseRecord, b: { minLat: number; maxLat: number; minLng: number; maxLng: number }) {
  const latR = b.maxLat - b.minLat || 1;
  const lngR = b.maxLng - b.minLng || 1;
  const left = ((c.longitude - b.minLng) / lngR) * 90 + 5;
  const top = (1 - (c.latitude - b.minLat) / latR) * 90 + 5;
  return { top: `${top}%`, left: `${left}%` };
}

const MAX_PINS = 800;

function MapPage() {
  const { cases, loading } = useCases();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const categories = useMemo(() => Array.from(new Set(cases.map(c => c.crimeCategory))).sort(), [cases]);

  const filtered = useMemo(() => cases.filter(c => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (categoryFilter !== "all" && c.crimeCategory !== categoryFilter) return false;
    return true;
  }), [cases, statusFilter, categoryFilter]);

  const plotted = useMemo(() => filtered.slice(0, MAX_PINS), [filtered]);

  const bounds = useMemo(() => {
    if (!plotted.length) return { minLat: 12, maxLat: 14, minLng: 77, maxLng: 78 };
    const lats = plotted.map(c => c.latitude);
    const lngs = plotted.map(c => c.longitude);
    return { minLat: Math.min(...lats), maxLat: Math.max(...lats), minLng: Math.min(...lngs), maxLng: Math.max(...lngs) };
  }, [plotted]);

  const hotspots = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of filtered) map.set(c.district, (map.get(c.district) ?? 0) + 1);
    return Array.from(map.entries()).map(([d, count]) => ({ district: d, count })).sort((a, b) => b.count - a.count).slice(0, 12);
  }, [filtered]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of filtered) map.set(c.crimeCategory, (map.get(c.crimeCategory) ?? 0) + 1);
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [filtered]);

  return (
    <AppShell eyebrow="Geospatial" title="Statewide Crime Map">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Crime Map · Intelligence"
          description={`Plotting ${plotted.length.toLocaleString()} of ${filtered.length.toLocaleString()} filtered incidents (of ${cases.length.toLocaleString()} total).`}
          actions={<DataToolbar />}
        />

        <Card className="glass-panel p-3">
          <div className="flex flex-wrap items-center gap-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="Under Investigation">Under Investigation</SelectItem>
                <SelectItem value="Chargesheet Filed">Chargesheet Filed</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[220px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Card className="glass-panel relative overflow-hidden h-[560px]">
            {loading && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/70 backdrop-blur">
                <AppLoader label="Loading geospatial data…" />
              </div>
            )}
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

            {plotted.map((c) => {
              const pos = project(c, bounds);
              const st = statusStyle[c.status] ?? statusStyle["Under Investigation"];
              return (
                <div key={c.id} className="absolute group" style={pos}>
                  <div className={`h-2 w-2 rounded-full ${st.dot} ${st.ring}`} />
                  <div className="pointer-events-none absolute left-4 top-0 z-10 whitespace-nowrap rounded border border-border/60 bg-background/95 px-2 py-1 text-[10px] backdrop-blur opacity-0 group-hover:opacity-100 transition">
                    <div className="font-mono">{c.firNo || c.crimeNo}</div>
                    <div>{c.policeStation} · {c.crimeCategory}</div>
                    <div className="text-muted-foreground max-w-[240px] truncate">{c.briefFacts}</div>
                  </div>
                </div>
              );
            })}

            {/* Legend (top-left) */}
            <div className="absolute top-4 left-4 z-10 space-y-3 rounded-md border border-border/60 bg-background/85 p-3 text-[11px] backdrop-blur">
              <div>
                <div className="mb-1.5 text-[10px] uppercase tracking-widest text-muted-foreground">Case status</div>
                <div className="flex flex-col gap-1.5">
                  {Object.entries(statusStyle).map(([label, s]) => (
                    <div key={label} className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${s.dot} ${s.ring}`} /> {label}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1.5 text-[10px] uppercase tracking-widest text-muted-foreground">Top categories</div>
                <div className="flex flex-col gap-1">
                  {byCategory.map(([name, count]) => (
                    <div key={name} className="flex items-center justify-between gap-4">
                      <span>{name}</span>
                      <span className="font-mono text-muted-foreground">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1.5 text-[10px] uppercase tracking-widest text-muted-foreground">Gravity</div>
                <div className="flex gap-1.5">
                  {Object.entries(gravityStyle).map(([label, cls]) => (
                    <Badge key={label} variant="outline" className={cls}>{label}</Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Attribution */}
            <div className="absolute bottom-2 right-3 z-10 text-[10px] text-muted-foreground/70">
              Karnataka geo-grid · display capped at {MAX_PINS} pins
            </div>
          </Card>

          <Card className="glass-panel p-4">
            <h3 className="text-sm font-semibold">Station hotspots</h3>
            <p className="text-xs text-muted-foreground">Ranked by filtered FIR count</p>
            <div className="mt-4 space-y-2 max-h-[440px] overflow-y-auto pr-1">
              {hotspots.map((d, i) => (
                <div key={d.district} className="flex items-center justify-between rounded-md border border-border/50 bg-muted/20 p-3">
                  <div>
                    <div className="text-sm font-medium">{d.district}</div>
                    <div className="text-[11px] text-muted-foreground">{d.count} FIRs</div>
                  </div>
                  <Badge variant="outline" className="text-primary border-primary/30">#{i + 1}</Badge>
                </div>
              ))}
              {!hotspots.length && <div className="text-xs text-muted-foreground py-6 text-center">No data yet.</div>}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
