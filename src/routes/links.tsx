import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCases, type CaseRecord } from "@/lib/data-store";
import { FileText, User, MapPin, Building2, Search, Link2 } from "lucide-react";

export const Route = createFileRoute("/links")({
  head: () => ({
    meta: [
      { title: "Link Analysis — Namma Kavacha" },
      { name: "description", content: "Dynamic entity relationship graph — search by case, person or crime type to reveal connections in real time." },
    ],
  }),
  component: LinksPage,
});

type NodeType = "case" | "person" | "district" | "station";
interface GNode { id: string; type: NodeType; label: string; sub?: string; x: number; y: number; weight: number }
interface GEdge { from: string; to: string; kind: string }

const typeColor: Record<NodeType, string> = {
  case: "oklch(0.62 0.19 256)",
  person: "oklch(0.65 0.2 25)",
  district: "oklch(0.7 0.18 180)",
  station: "oklch(0.75 0.15 90)",
};
const typeIcon = { case: FileText, person: User, district: MapPin, station: Building2 } as const;

function normalize(s: string) { return s.trim().toLowerCase(); }

function buildGraph(seed: CaseRecord, all: CaseRecord[]): { nodes: GNode[]; edges: GEdge[] } {
  const nodes = new Map<string, GNode>();
  const edges: GEdge[] = [];
  const add = (n: Omit<GNode, "x" | "y" | "weight">) => {
    const cur = nodes.get(n.id);
    if (cur) { cur.weight += 1; return cur; }
    const nn: GNode = { ...n, x: 50, y: 50, weight: 1 };
    nodes.set(n.id, nn);
    return nn;
  };

  const seedId = `case:${seed.id}`;
  add({ id: seedId, type: "case", label: seed.firNo || seed.crimeNo, sub: seed.crimeCategory });
  const victimKey = normalize(seed.victimName);
  const accusedKey = normalize(seed.accusedName);
  const vId = `person:${victimKey}`; const aId = `person:${accusedKey}`;
  add({ id: vId, type: "person", label: seed.victimName, sub: "Victim" });
  add({ id: aId, type: "person", label: seed.accusedName, sub: "Accused" });
  edges.push({ from: seedId, to: vId, kind: "victim" });
  edges.push({ from: seedId, to: aId, kind: "accused" });
  const dId = `district:${seed.district}`;
  const sId = `station:${seed.policeStation}`;
  add({ id: dId, type: "district", label: seed.district });
  add({ id: sId, type: "station", label: seed.policeStation, sub: seed.district });
  edges.push({ from: seedId, to: sId, kind: "registered" });
  edges.push({ from: sId, to: dId, kind: "in" });

  // Related cases via shared accused or victim name
  const related = all.filter(c => c.id !== seed.id && (
    normalize(c.accusedName) === accusedKey ||
    normalize(c.victimName) === accusedKey ||
    normalize(c.accusedName) === victimKey
  )).slice(0, 8);

  for (const r of related) {
    const rid = `case:${r.id}`;
    add({ id: rid, type: "case", label: r.firNo || r.crimeNo, sub: r.crimeCategory });
    const raId = `person:${normalize(r.accusedName)}`;
    add({ id: raId, type: "person", label: r.accusedName, sub: "Accused" });
    edges.push({ from: rid, to: raId, kind: "accused" });
    // link seed accused to related case if match
    if (normalize(r.accusedName) === accusedKey) edges.push({ from: aId, to: rid, kind: "linked" });
    if (normalize(r.victimName) === accusedKey) {
      const rvId = `person:${normalize(r.victimName)}`;
      add({ id: rvId, type: "person", label: r.victimName, sub: "Victim" });
      edges.push({ from: rid, to: rvId, kind: "victim" });
    }
    const rsId = `station:${r.policeStation}`;
    add({ id: rsId, type: "station", label: r.policeStation, sub: r.district });
    edges.push({ from: rid, to: rsId, kind: "registered" });
  }

  // Radial layout — seed center, others on a ring
  const arr = Array.from(nodes.values());
  const centerId = seedId;
  const others = arr.filter(n => n.id !== centerId);
  const cx = 50, cy = 50;
  arr.find(n => n.id === centerId)!.x = cx;
  arr.find(n => n.id === centerId)!.y = cy;
  // Group others by type for tidier rings
  const ringOrder: NodeType[] = ["person", "case", "station", "district"];
  const radii: Record<NodeType, number> = { person: 22, case: 36, station: 30, district: 42 };
  const buckets: Record<NodeType, GNode[]> = { case: [], person: [], district: [], station: [] };
  others.forEach(n => buckets[n.type].push(n));
  ringOrder.forEach(type => {
    const list = buckets[type];
    const n = list.length;
    list.forEach((node, i) => {
      const angle = (i / Math.max(1, n)) * Math.PI * 2 + (type === "case" ? 0.3 : 0);
      node.x = cx + Math.cos(angle) * radii[type];
      node.y = cy + Math.sin(angle) * radii[type];
    });
  });

  return { nodes: arr, edges };
}

function LinksPage() {
  const { cases } = useCases();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("all");

  const categories = useMemo(() => Array.from(new Set(cases.map(c => c.crimeCategory))).sort(), [cases]);

  const results = useMemo(() => {
    const q = normalize(query);
    let base = cases;
    if (category !== "all") base = base.filter(c => c.crimeCategory === category);
    if (!q) return base.slice(0, 25);
    return base.filter(c => {
      const hay = `${c.firNo ?? ""} ${c.crimeNo} ${c.crimeCategory} ${c.crimeSubType} ${c.accusedName} ${c.victimName} ${c.district} ${c.policeStation}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 25);
  }, [cases, query, category]);

  const seed = useMemo(() => {
    if (selectedId) return cases.find(c => c.id === selectedId) ?? results[0];
    return results[0];
  }, [cases, selectedId, results]);

  const graph = useMemo(() => seed ? buildGraph(seed, cases) : { nodes: [], edges: [] }, [seed, cases]);
  const nodeById = useMemo(() => Object.fromEntries(graph.nodes.map(n => [n.id, n])), [graph]);

  return (
    <AppShell eyebrow="Analysis" title="Link Analysis · Live">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Link Analysis"
          description="Search by FIR number, person, or crime type — the graph rebuilds in real time from the live case registry."
        />

        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="glass-panel p-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(e) => { setQuery(e.target.value); setSelectedId(null); }} placeholder="Search case ID, accused/victim name, crime type…" className="pl-8" />
              </div>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-[220px]"><SelectValue placeholder="Crime type" /></SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  <SelectItem value="all">All crime types</SelectItem>
                  {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Badge variant="outline" className="ml-auto"><Link2 className="mr-1 h-3 w-3" />{graph.nodes.length} nodes · {graph.edges.length} edges</Badge>
            </div>
          </Card>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr_260px]">
          {/* Results list */}
          <Card className="glass-panel p-3 max-h-[640px] overflow-y-auto">
            <div className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Matches ({results.length})</div>
            <div className="space-y-1.5">
              {results.map(c => (
                <button
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full rounded-md border p-2.5 text-left text-xs transition ${seed?.id === c.id ? "border-primary bg-primary/10" : "border-border/40 bg-muted/20 hover:border-primary/40"}`}
                >
                  <div className="font-mono font-semibold">{c.firNo || c.crimeNo}</div>
                  <div className="text-muted-foreground">{c.crimeCategory}</div>
                  <div className="mt-1">{c.accusedName} → {c.victimName}</div>
                  <div className="text-[10px] text-muted-foreground">{c.policeStation}, {c.district}</div>
                </button>
              ))}
              {!results.length && <div className="text-xs text-muted-foreground py-6 text-center">No matches — try a different query.</div>}
            </div>
          </Card>

          {/* Graph */}
          <Card className="glass-panel relative h-[640px] overflow-hidden">
            <svg className="absolute inset-0 h-full w-full opacity-10">
              <defs>
                <pattern id="grid2" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid2)" />
            </svg>

            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              {graph.edges.map((e, i) => {
                const a = nodeById[e.from]; const b = nodeById[e.to];
                if (!a || !b) return null;
                return (
                  <motion.line
                    key={i}
                    x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                    stroke={e.kind === "linked" ? "oklch(0.75 0.2 25 / 0.8)" : "oklch(0.6 0.15 220 / 0.55)"}
                    strokeWidth={e.kind === "linked" ? "0.35" : "0.2"}
                    strokeDasharray={e.kind === "linked" ? "0" : "0.7 0.4"}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.5, delay: i * 0.01 }}
                  />
                );
              })}
            </svg>

            {graph.nodes.map((n, i) => {
              const Icon = typeIcon[n.type];
              const size = n.type === "case" && seed && n.id === `case:${seed.id}` ? 56 : 40;
              return (
                <motion.div
                  key={n.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ top: `${n.y}%`, left: `${n.x}%` }}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: i * 0.015 }}
                >
                  <div
                    className="flex items-center justify-center rounded-full border-2 backdrop-blur"
                    style={{
                      width: size, height: size,
                      borderColor: typeColor[n.type],
                      background: `color-mix(in oklab, ${typeColor[n.type]} 18%, transparent)`,
                      boxShadow: `0 0 22px color-mix(in oklab, ${typeColor[n.type]} 45%, transparent)`,
                    }}
                  >
                    <Icon className="h-4 w-4" style={{ color: typeColor[n.type] }} />
                  </div>
                  <div className="mt-1 max-w-[140px] whitespace-nowrap overflow-hidden text-ellipsis text-center text-[10px] text-foreground/90">
                    {n.label}
                  </div>
                  {n.sub && <div className="text-center text-[9px] text-muted-foreground">{n.sub}</div>}
                </motion.div>
              );
            })}

            {!seed && (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                Search or pick a case to build the link graph.
              </div>
            )}
          </Card>

          {/* Details */}
          <Card className="glass-panel p-4">
            <h3 className="text-sm font-semibold">Legend</h3>
            <div className="mt-2 space-y-1.5">
              {(Object.keys(typeColor) as NodeType[]).map(k => (
                <div key={k} className="flex items-center gap-2 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: typeColor[k] }} />
                  <span className="capitalize">{k}</span>
                </div>
              ))}
            </div>
            {seed && (
              <div className="mt-5 space-y-2 border-t border-border/50 pt-4 text-xs">
                <div className="font-mono font-semibold">{seed.firNo || seed.crimeNo}</div>
                <div className="text-muted-foreground">{seed.crimeCategory} · {seed.crimeSubType}</div>
                <div className="flex justify-between"><span className="text-muted-foreground">Accused</span><span>{seed.accusedName}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Victim</span><span>{seed.victimName}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Station</span><span>{seed.policeStation}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">District</span><span>{seed.district}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Status</span><Badge variant="outline" className="text-[10px]">{seed.status}</Badge></div>
                <div className="mt-3 rounded-md border border-primary/30 bg-primary/10 p-2.5">
                  <div className="text-[10px] uppercase tracking-widest text-primary">Insight</div>
                  <p className="mt-1 text-muted-foreground">
                    {graph.nodes.filter(n => n.type === "case").length - 1} related case(s) share persons with this FIR. Red edges indicate a same-person link across cases.
                  </p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
