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
import {
  ArrowDownRight,
  ArrowUpRight,
  ShieldAlert,
  Activity,
  MapPin,
  Clock,
  Users,
} from "lucide-react";
import { alerts, crimeByCategory, crimeTrend, districtHotspots, kpis, recentFIRs, type Severity } from "@/lib/mock-data";

const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

const severityStyles: Record<Severity, string> = {
  Low: "bg-muted text-muted-foreground border-border",
  Medium: "bg-accent/15 text-accent border-accent/30",
  High: "bg-warning/15 text-warning border-warning/30",
  Critical: "bg-destructive/15 text-destructive border-destructive/30",
};

function fmtTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function Dashboard() {
  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Hero header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-widest">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
            Live · Karnataka statewide feed
          </div>
          <h1 className="mt-1 text-2xl md:text-3xl font-semibold tracking-tight">
            Good morning, <span className="gradient-text">ACP Rajshekar</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            37 new FIRs since your last visit · 5 critical alerts require review
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-muted/40">
            <Clock className="h-3 w-3 mr-1" /> Updated just now
          </Badge>
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
            <ShieldAlert className="h-3 w-3 mr-1" /> Threat Level: Elevated
          </Badge>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <Card key={k.label} className="glass-panel">
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{k.label}</div>
              <div className="mt-1 flex items-baseline justify-between">
                <div className="text-2xl font-semibold tracking-tight">{k.value}</div>
                <span
                  className={`inline-flex items-center text-xs font-medium ${
                    k.trend === "up" ? "text-success" : "text-destructive"
                  }`}
                >
                  {k.trend === "up" ? (
                    <ArrowUpRight className="h-3 w-3" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3" />
                  )}
                  {k.delta}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-muted-foreground">{k.hint}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="glass-panel lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">Crime Registration vs Closure</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">Rolling 9-month trend</p>
            </div>
            <Badge variant="outline" className="text-[10px]">
              <Activity className="h-3 w-3 mr-1" /> Live
            </Badge>
          </CardHeader>
          <CardContent className="h-[260px] p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={crimeTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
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
                <YAxis stroke="var(--muted-foreground)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="registered" stroke="var(--chart-1)" fill="url(#reg)" strokeWidth={2} />
                <Area type="monotone" dataKey="closed" stroke="var(--chart-2)" fill="url(#cls)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Crime Category Mix</CardTitle>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={crimeByCategory}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={85}
                  paddingAngle={2}
                  stroke="var(--background)"
                >
                  {crimeByCategory.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-1 -mt-4 text-[11px]">
              {crimeByCategory.map((c, i) => (
                <div key={c.name} className="flex items-center gap-1.5 text-muted-foreground">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                  />
                  {c.name}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="glass-panel lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Recent FIRs</CardTitle>
            <p className="text-xs text-muted-foreground">Statewide, most recent first</p>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                    <th className="px-4 py-2 font-medium">FIR</th>
                    <th className="px-4 py-2 font-medium">District · PS</th>
                    <th className="px-4 py-2 font-medium">Severity</th>
                    <th className="px-4 py-2 font-medium">Officer</th>
                    <th className="px-4 py-2 font-medium">Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {recentFIRs.map((f) => (
                    <tr key={f.id} className="border-b border-border/50 hover:bg-muted/30 transition">
                      <td className="px-4 py-3">
                        <div className="font-mono text-[11px] text-muted-foreground">{f.firNumber}</div>
                        <div className="font-medium">{f.title}</div>
                        <div className="mt-1 flex gap-1 flex-wrap">
                          {f.actSections.map((s) => (
                            <span
                              key={s}
                              className="text-[10px] font-mono rounded bg-muted/60 border border-border px-1.5 py-0.5 text-muted-foreground"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="flex items-center gap-1"><MapPin className="h-3 w-3 text-muted-foreground" />{f.district}</div>
                        <div className="text-muted-foreground">{f.policeStation}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={severityStyles[f.severity]}>
                          {f.severity}
                        </Badge>
                        <div className="mt-1 text-[11px] text-muted-foreground">{f.status}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {f.officer}
                        <div className="text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Users className="h-3 w-3" /> {f.victims}V · {f.accused}A
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {fmtTime(f.registeredAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">AI Alerts</CardTitle>
            <p className="text-xs text-muted-foreground">Detected in the last 24 hours</p>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {alerts.map((a) => (
              <div
                key={a.id}
                className="rounded-lg border border-border bg-muted/30 p-3 hover:border-primary/40 transition"
              >
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className={severityStyles[a.severity]}>
                    {a.type}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">{a.severity}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed">{a.text}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* District hotspots */}
      <Card className="glass-panel">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">District Hotspots</CardTitle>
          <p className="text-xs text-muted-foreground">Case volume · month-over-month change</p>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtHotspots} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="district" stroke="var(--muted-foreground)" fontSize={10} tick={{ dy: 4 }} interval={0} angle={-15} height={45} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="cases" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {districtHotspots.map((d) => (
              <div key={d.district} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{d.district}</span>
                  <span className={d.change >= 0 ? "text-destructive" : "text-success"}>
                    {d.change >= 0 ? "+" : ""}
                    {d.change}%
                  </span>
                </div>
                <Progress value={(d.cases / 3500) * 100} className="h-1.5" />
                <div className="text-[10px] text-muted-foreground">{d.cases.toLocaleString()} cases</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
