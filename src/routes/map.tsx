import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { DataToolbar } from "@/components/app/DataToolbar";
import { AppLoader } from "@/components/app/AppLoader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCases } from "@/lib/data-store";
import { Search } from "lucide-react";

const LeafletMap = lazy(() => import("@/components/app/LeafletMap"));

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Crime Map — Namma Kavacha" },
      { name: "description", content: "Live geospatial intelligence across India — district-level FIR heatmap with real-time updates." },
    ],
  }),
  component: MapPage,
});

const statusStyle: Record<string, { dot: string; label: string }> = {
  "Under Investigation": { dot: "bg-amber-400", label: "Under Investigation" },
  "Chargesheet Filed": { dot: "bg-blue-400", label: "Chargesheet Filed" },
  Closed: { dot: "bg-emerald-400", label: "Closed" },
};

function MapPage() {
  const { cases, loading } = useCases();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [districtFilter, setDistrictFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => { setHydrated(true); }, []);

  const categories = useMemo(() => Array.from(new Set(cases.map(c => c.crimeCategory))).sort(), [cases]);
  const districts = useMemo(() => Array.from(new Set(cases.map(c => c.district))).sort(), [cases]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cases.filter(c => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (categoryFilter !== "all" && c.crimeCategory !== categoryFilter) return false;
      if (districtFilter !== "all" && c.district !== districtFilter) return false;
      if (q) {
        const hay = `${c.firNo ?? ""} ${c.crimeNo} ${c.crimeCategory} ${c.crimeSubType} ${c.district} ${c.policeStation} ${c.accusedName} ${c.victimName} ${c.briefFacts}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cases, statusFilter, categoryFilter, districtFilter, query]);

  const hotspots = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of filtered) map.set(c.district, (map.get(c.district) ?? 0) + 1);
    return Array.from(map.entries()).map(([district, count]) => ({ district, count })).sort((a, b) => b.count - a.count).slice(0, 15);
  }, [filtered]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of filtered) map.set(c.crimeCategory, (map.get(c.crimeCategory) ?? 0) + 1);
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [filtered]);

  return (
    <AppShell eyebrow="Geospatial" title="Crime Map · India">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Crime Map · Live Intelligence"
          description={`${filtered.length.toLocaleString()} of ${cases.length.toLocaleString()} FIRs plotted across India (real-time — updates as data changes).`}
          actions={<DataToolbar />}
        />

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card className="glass-panel p-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search FIR, accused, victim, brief facts…" className="pl-8" />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[190px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="Under Investigation">Under Investigation</SelectItem>
                  <SelectItem value="Chargesheet Filed">Chargesheet Filed</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[200px]"><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={districtFilter} onValueChange={setDistrictFilter}>
                <SelectTrigger className="w-[200px]"><SelectValue placeholder="District" /></SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  <SelectItem value="all">All districts</SelectItem>
                  {districts.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </Card>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <Card className="glass-panel relative overflow-hidden h-[620px] p-0">
              {(loading || !hydrated) && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/80 backdrop-blur">
                  <AppLoader label="Loading India crime map…" />
                </div>
              )}
              {hydrated && (
                <Suspense fallback={<div className="absolute inset-0 flex items-center justify-center"><AppLoader label="Initializing map…" /></div>}>
                  <LeafletMap cases={filtered} />
                </Suspense>
              )}

              <div className="absolute top-3 left-3 z-[500] space-y-2 rounded-md border border-border/60 bg-background/85 p-3 text-[11px] backdrop-blur pointer-events-none">
                <div>
                  <div className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">Legend</div>
                  {Object.entries(statusStyle).map(([label, s]) => (
                    <div key={label} className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${s.dot}`} /> {label}
                    </div>
                  ))}
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full border border-cyan-400/70 bg-cyan-500/30" /> District heat
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, delay: 0.05 }}>
            <Card className="glass-panel p-4">
              <h3 className="text-sm font-semibold">District hotspots</h3>
              <p className="text-xs text-muted-foreground">Ranked by filtered FIR count · live</p>
              <div className="mt-4 space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {hotspots.map((d, i) => (
                  <motion.button
                    key={d.district}
                    onClick={() => setDistrictFilter(d.district)}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: i * 0.02 }}
                    className="w-full flex items-center justify-between rounded-md border border-border/50 bg-muted/20 p-3 text-left hover:border-primary/50 hover:bg-primary/5 transition"
                  >
                    <div>
                      <div className="text-sm font-medium">{d.district}</div>
                      <div className="text-[11px] text-muted-foreground">{d.count} FIRs</div>
                    </div>
                    <Badge variant="outline" className="text-primary border-primary/30">#{i + 1}</Badge>
                  </motion.button>
                ))}
                {!hotspots.length && <div className="text-xs text-muted-foreground py-6 text-center">No data yet.</div>}
              </div>

              <div className="mt-4 border-t border-border/50 pt-3">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">Top categories</h4>
                <div className="space-y-1.5">
                  {byCategory.map(([name, count]) => (
                    <div key={name} className="flex items-center justify-between text-xs">
                      <span className="truncate">{name}</span>
                      <span className="font-mono text-muted-foreground">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </AppShell>
  );
}
