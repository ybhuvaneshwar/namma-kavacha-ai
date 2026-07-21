import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, Clock, MapPin, ShieldAlert } from "lucide-react";
import { useCases, type CaseRecord } from "@/lib/data-store";
import { DataToolbar } from "@/components/app/DataToolbar";
import { AppLoader } from "@/components/app/AppLoader";

const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function monthKey(d: string) {
  const [y, m] = d.split("-");
  return `${y}-${m}`;
}
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function buildTrend(cases: CaseRecord[]) {
  const byMonth = new Map<string, { registered: number; closed: number }>();
  for (const c of cases) {
    const k = monthKey(c.registeredDate);
    const cur = byMonth.get(k) ?? { registered: 0, closed: 0 };
    cur.registered++;
    if (c.status === "Closed" || c.status === "Chargesheet Filed") cur.closed++;
    byMonth.set(k, cur);
  }
  return Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => ({ month: MONTH_LABELS[parseInt(k.split("-")[1], 10) - 1] ?? k, ...v }));
}

export function Dashboard() {
  const { cases, loading } = useCases();


  const kpis = useMemo(() => {
    const total = cases.length;
    const active = cases.filter((c) => c.status === "Under Investigation").length;
    const cs = cases.filter((c) => c.status === "Chargesheet Filed").length;
    const closed = cases.filter((c) => c.status === "Closed").length;
    return [
      { label: "Total FIRs", value: total.toString(), hint: "in registry" },
      { label: "Under Investigation", value: active.toString(), hint: `${total ? Math.round((active / total) * 100) : 0}% of total` },
      { label: "Chargesheet Filed", value: cs.toString(), hint: "cases progressing" },
      { label: "Closed", value: closed.toString(), hint: "resolved" },
    ];
  }, [cases]);

  const trend = useMemo(() => buildTrend(cases), [cases]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of cases) map.set(c.crimeCategory, (map.get(c.crimeCategory) ?? 0) + 1);
    return Array.from(map.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [cases]);

  const districts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of cases) map.set(c.district, (map.get(c.district) ?? 0) + 1);
    const max = Math.max(1, ...map.values());
    return Array.from(map.entries())
      .map(([district, count]) => ({ district, count, pct: (count / max) * 100 }))
      .sort((a, b) => b.count - a.count);
  }, [cases]);

  const recent = useMemo(
    () => [...cases].sort((a, b) => b.registeredDate.localeCompare(a.registeredDate)).slice(0, 6),
    [cases],
  );

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <AppLoader label="Loading FIR intelligence…" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-widest">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
            Live · Karnataka statewide feed
          </div>
          <h1 className="mt-1 text-2xl md:text-3xl font-semibold tracking-tight">
            Command Center · <span className="gradient-text">{cases.length} FIRs</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Everything below updates the moment you add a case or import an Excel file.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="bg-muted/40"><Clock className="h-3 w-3 mr-1" /> Updated just now</Badge>
          <DataToolbar />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <Card key={k.label} className="glass-panel">
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{k.label}</div>
              <div className="mt-1 text-2xl font-semibold tracking-tight">{k.value}</div>
              <div className="mt-1 text-[11px] text-muted-foreground">{k.hint}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="glass-panel lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">Registration vs Progression</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">By month of registration</p>
            </div>
            <Badge variant="outline" className="text-[10px]"><Activity className="h-3 w-3 mr-1" /> Live</Badge>
          </CardHeader>
          <CardContent className="h-[260px] p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="reg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cls" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="registered" stroke="var(--chart-1)" fill="url(#reg)" strokeWidth={2} />
                <Area type="monotone" dataKey="closed" stroke="var(--chart-2)" fill="url(#cls)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Crime Category Mix</CardTitle>
            <p className="text-xs text-muted-foreground">All registered FIRs</p>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2} stroke="var(--background)">
                  {byCategory.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-1 -mt-4 text-[11px]">
              {byCategory.map((c, i) => (
                <div key={c.name} className="flex items-center gap-1.5 text-muted-foreground truncate">
                  <span className="inline-block h-2 w-2 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                  <span className="truncate">{c.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="glass-panel lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Recent FIRs</CardTitle>
            <p className="text-xs text-muted-foreground">Most recent first</p>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                    <th className="px-4 py-2 font-medium">FIR</th>
                    <th className="px-4 py-2 font-medium">District</th>
                    <th className="px-4 py-2 font-medium">Status</th>
                    <th className="px-4 py-2 font-medium">Officer</th>
                    <th className="px-4 py-2 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((f) => (
                    <tr key={f.id} className="border-b border-border/50 hover:bg-muted/30 transition">
                      <td className="px-4 py-3">
                        <div className="font-mono text-[11px] text-muted-foreground">{f.crimeNo}</div>
                        <div className="font-medium">{f.briefFacts}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="flex items-center gap-1"><MapPin className="h-3 w-3 text-muted-foreground" />{f.district}</div>
                        <div className="text-muted-foreground">{f.policeStation}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">{f.status}</td>
                      <td className="px-4 py-3 text-xs">{f.officer}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{f.registeredDate}</td>
                    </tr>
                  ))}
                  {!recent.length && (
                    <tr><td colSpan={5} className="text-center text-sm text-muted-foreground py-10">No cases yet. Add one or import an Excel file.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">District Hotspots</CardTitle>
            <p className="text-xs text-muted-foreground">By FIR volume</p>
          </CardHeader>
          <CardContent className="space-y-2">
            {districts.map((d) => (
              <div key={d.district} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{d.district}</span>
                  <span className="text-muted-foreground">{d.count}</span>
                </div>
                <Progress value={d.pct} className="h-1.5" />
              </div>
            ))}
            {!districts.length && (
              <div className="text-sm text-muted-foreground text-center py-6">No data</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="glass-panel">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Category Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCategory} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="value" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
        <ShieldAlert className="h-3 w-3" /> Tip: Use “Template” for the exact Excel columns the importer expects.
      </div>
    </div>
  );
}
