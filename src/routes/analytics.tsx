import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { analyticsByHour, clearanceRate, crimeByCategory, crimeTrend } from "@/lib/mock-data";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { Download } from "lucide-react";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — Namma Kavacha" },
      { name: "description", content: "Deep analytics on crime patterns, clearance rates, and temporal trends." },
    ],
  }),
  component: AnalyticsPage,
});

const pieColors = ["oklch(0.62 0.19 256)", "oklch(0.7 0.18 200)", "oklch(0.65 0.2 25)", "oklch(0.75 0.15 90)", "oklch(0.6 0.15 300)"];

function AnalyticsPage() {
  return (
    <AppShell eyebrow="Analytics" title="Intelligence Analytics">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Analytics"
          description="Statistical intelligence — temporal, categorical, and district-level patterns across the state."
          actions={<Button variant="outline" size="sm"><Download className="mr-1.5 h-4 w-4" /> Export dataset</Button>}
        />

        <div className="grid gap-4 md:grid-cols-4">
          {[
            { label: "Clearance rate", value: "67.4%", hint: "+2.1 pts MoM" },
            { label: "Avg. resolution", value: "42 d", hint: "-3d MoM" },
            { label: "Repeat offenders", value: "18.2%", hint: "+0.4 pts" },
            { label: "Data confidence", value: "94%", hint: "cross-source" },
          ].map((k) => (
            <Card key={k.label} className="glass-panel p-4">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{k.label}</div>
              <div className="mt-1 text-2xl font-semibold">{k.value}</div>
              <div className="text-[11px] text-muted-foreground">{k.hint}</div>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="glass-panel p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Incidents by hour of day</h3>
              <span className="text-[11px] text-muted-foreground">Statewide · rolling 7d</span>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={analyticsByHour}>
                <defs>
                  <linearGradient id="hourFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.62 0.19 256)" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="oklch(0.62 0.19 256)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="oklch(0.3 0.02 258)" strokeDasharray="3 3" />
                <XAxis dataKey="hour" stroke="oklch(0.6 0.02 258)" fontSize={10} />
                <YAxis stroke="oklch(0.6 0.02 258)" fontSize={10} />
                <Tooltip contentStyle={{ background: "oklch(0.14 0.03 258)", border: "1px solid oklch(0.3 0.05 258)", borderRadius: 8 }} />
                <Area type="monotone" dataKey="incidents" stroke="oklch(0.62 0.19 256)" fill="url(#hourFill)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card className="glass-panel p-4">
            <h3 className="text-sm font-semibold">Crime category mix</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={crimeByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2}>
                  {crimeByCategory.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "oklch(0.14 0.03 258)", border: "1px solid oklch(0.3 0.05 258)", borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card className="glass-panel p-4">
            <h3 className="text-sm font-semibold">Clearance rate by district</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={clearanceRate}>
                <CartesianGrid stroke="oklch(0.3 0.02 258)" strokeDasharray="3 3" />
                <XAxis dataKey="district" stroke="oklch(0.6 0.02 258)" fontSize={10} />
                <YAxis stroke="oklch(0.6 0.02 258)" fontSize={10} />
                <Tooltip contentStyle={{ background: "oklch(0.14 0.03 258)", border: "1px solid oklch(0.3 0.05 258)", borderRadius: 8 }} />
                <Bar dataKey="rate" fill="oklch(0.7 0.18 200)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="glass-panel p-4">
            <h3 className="text-sm font-semibold">Registered vs closed (9 mo)</h3>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={crimeTrend}>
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
                <YAxis stroke="oklch(0.6 0.02 258)" fontSize={10} />
                <Tooltip contentStyle={{ background: "oklch(0.14 0.03 258)", border: "1px solid oklch(0.3 0.05 258)", borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="registered" stroke="oklch(0.65 0.2 25)" fill="url(#regFill)" strokeWidth={2} />
                <Area type="monotone" dataKey="closed" stroke="oklch(0.7 0.18 160)" fill="url(#clsFill)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
