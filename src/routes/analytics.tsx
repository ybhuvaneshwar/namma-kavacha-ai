import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { DataToolbar } from "@/components/app/DataToolbar";
import { Card } from "@/components/ui/card";
import { useCases } from "@/lib/data-store";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — Namma Kavacha" },
      { name: "description", content: "Deep analytics on crime patterns and clearance rates." },
    ],
  }),
  component: AnalyticsPage,
});

const pieColors = ["oklch(0.62 0.19 256)", "oklch(0.7 0.18 200)", "oklch(0.65 0.2 25)", "oklch(0.75 0.15 90)", "oklch(0.6 0.15 300)"];
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function AnalyticsPage() {
  const { cases } = useCases();

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of cases) map.set(c.crimeCategory, (map.get(c.crimeCategory) ?? 0) + 1);
    return Array.from(map.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [cases]);

  const byDistrict = useMemo(() => {
    const map = new Map<string, { registered: number; closed: number }>();
    for (const c of cases) {
      const cur = map.get(c.district) ?? { registered: 0, closed: 0 };
      cur.registered++;
      if (c.status === "Closed" || c.status === "Chargesheet Filed") cur.closed++;
      map.set(c.district, cur);
    }
    return Array.from(map.entries()).map(([district, v]) => ({
      district,
      rate: v.registered ? Math.round((v.closed / v.registered) * 100) : 0,
    }));
  }, [cases]);

  const byMonth = useMemo(() => {
    const map = new Map<string, { registered: number; closed: number }>();
    for (const c of cases) {
      const k = c.registeredDate.slice(0, 7);
      const cur = map.get(k) ?? { registered: 0, closed: 0 };
      cur.registered++;
      if (c.status === "Closed" || c.status === "Chargesheet Filed") cur.closed++;
      map.set(k, cur);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => ({ month: MONTH_LABELS[parseInt(k.split("-")[1], 10) - 1] ?? k, ...v }));
  }, [cases]);

  const totals = useMemo(() => {
    const closed = cases.filter((c) => c.status === "Closed" || c.status === "Chargesheet Filed").length;
    return {
      total: cases.length,
      rate: cases.length ? Math.round((closed / cases.length) * 100) : 0,
      categories: byCategory.length,
      districts: byDistrict.length,
    };
  }, [cases, byCategory, byDistrict]);

  return (
    <AppShell eyebrow="Analytics" title="Intelligence Analytics">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Analytics"
          description="Every chart here recomputes from your current dataset."
          actions={<DataToolbar />}
        />

        <div className="grid gap-4 md:grid-cols-4">
          {[
            { label: "Total FIRs", value: totals.total.toString() },
            { label: "Clearance rate", value: `${totals.rate}%` },
            { label: "Crime categories", value: totals.categories.toString() },
            { label: "Districts covered", value: totals.districts.toString() },
          ].map((k) => (
            <Card key={k.label} className="glass-panel p-4">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{k.label}</div>
              <div className="mt-1 text-2xl font-semibold">{k.value}</div>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="glass-panel p-4">
            <h3 className="text-sm font-semibold">Registered vs progressed (monthly)</h3>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={byMonth}>
                <defs>
                  <linearGradient id="regFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.65 0.2 25)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="oklch(0.65 0.2 25)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="clsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.7 0.18 160)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="oklch(0.7 0.18 160)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="oklch(0.3 0.02 258)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="oklch(0.6 0.02 258)" fontSize={10} />
                <YAxis stroke="oklch(0.6 0.02 258)" fontSize={10} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "oklch(0.14 0.03 258)", border: "1px solid oklch(0.3 0.05 258)", borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="registered" stroke="oklch(0.65 0.2 25)" fill="url(#regFill)" strokeWidth={2} />
                <Area type="monotone" dataKey="closed" stroke="oklch(0.7 0.18 160)" fill="url(#clsFill)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card className="glass-panel p-4">
            <h3 className="text-sm font-semibold">Crime category mix</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={byCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2}>
                  {byCategory.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "oklch(0.14 0.03 258)", border: "1px solid oklch(0.3 0.05 258)", borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card className="glass-panel p-4 lg:col-span-2">
            <h3 className="text-sm font-semibold">Clearance rate by district</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={byDistrict}>
                <CartesianGrid stroke="oklch(0.3 0.02 258)" strokeDasharray="3 3" />
                <XAxis dataKey="district" stroke="oklch(0.6 0.02 258)" fontSize={10} />
                <YAxis stroke="oklch(0.6 0.02 258)" fontSize={10} />
                <Tooltip contentStyle={{ background: "oklch(0.14 0.03 258)", border: "1px solid oklch(0.3 0.05 258)", borderRadius: 8 }} />
                <Bar dataKey="rate" fill="oklch(0.7 0.18 200)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
