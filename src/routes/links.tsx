import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { linkGraph } from "@/lib/mock-data";
import { User, FileText, Car, Phone, CreditCard, Expand, Save } from "lucide-react";

export const Route = createFileRoute("/links")({
  head: () => ({
    meta: [
      { title: "Link Analysis — Namma Kavacha" },
      { name: "description", content: "Entity relationship graph across cases, subjects, vehicles, and communications." },
    ],
  }),
  component: LinksPage,
});

const typeIcon = { person: User, case: FileText, vehicle: Car, phone: Phone, account: CreditCard } as const;
const typeColor: Record<string, string> = {
  person: "oklch(0.65 0.2 25)",
  case: "oklch(0.62 0.19 256)",
  vehicle: "oklch(0.7 0.18 180)",
  phone: "oklch(0.75 0.15 90)",
  account: "oklch(0.68 0.2 300)",
};

function LinksPage() {
  const { nodes, edges } = linkGraph;
  const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <AppShell eyebrow="Analysis" title="Link Analysis">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Link Analysis"
          description="Interactive entity graph — persons, cases, vehicles, phones, and financial accounts."
          actions={
            <>
              <Button variant="outline" size="sm"><Save className="mr-1.5 h-4 w-4" /> Save graph</Button>
              <Button variant="outline" size="sm"><Expand className="mr-1.5 h-4 w-4" /> Expand</Button>
            </>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <Card className="glass-panel relative h-[600px] overflow-hidden">
            <svg className="absolute inset-0 h-full w-full opacity-10">
              <defs>
                <pattern id="grid2" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid2)" />
            </svg>

            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              {edges.map((e, i) => {
                const a = nodeById[e.from];
                const b = nodeById[e.to];
                if (!a || !b) return null;
                return (
                  <g key={i}>
                    <line
                      x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                      stroke="oklch(0.6 0.15 220 / 0.5)"
                      strokeWidth="0.25"
                      strokeDasharray="0.6 0.4"
                    />
                  </g>
                );
              })}
            </svg>

            {nodes.map((n) => {
              const Icon = typeIcon[n.type as keyof typeof typeIcon] ?? User;
              return (
                <div
                  key={n.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ top: `${n.y}%`, left: `${n.x}%` }}
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-full border-2 backdrop-blur"
                    style={{
                      borderColor: typeColor[n.type],
                      background: `color-mix(in oklab, ${typeColor[n.type]} 15%, transparent)`,
                      boxShadow: `0 0 24px color-mix(in oklab, ${typeColor[n.type]} 40%, transparent)`,
                    }}
                  >
                    <Icon className="h-5 w-5" style={{ color: typeColor[n.type] }} />
                  </div>
                  <div className="mt-1 whitespace-nowrap text-center text-[10px] text-muted-foreground">
                    {n.label}
                  </div>
                </div>
              );
            })}
          </Card>

          <Card className="glass-panel p-4">
            <h3 className="text-sm font-semibold">Legend & Metrics</h3>
            <div className="mt-3 space-y-2">
              {Object.entries(typeColor).map(([k, c]) => (
                <div key={k} className="flex items-center gap-2 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
                  <span className="capitalize">{k}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-2 border-t border-border/50 pt-4 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Nodes</span><span className="font-mono">{nodes.length}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Edges</span><span className="font-mono">{edges.length}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Density</span><span className="font-mono">0.38</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Central node</span><span className="font-mono">FIR/BLR/00415</span></div>
            </div>
            <div className="mt-6 rounded-md border border-primary/30 bg-primary/10 p-3 text-xs">
              <div className="font-semibold text-primary">AI insight</div>
              <p className="mt-1 text-muted-foreground">
                Vehicle KA-01-AB-2231 links Manoj K. and Aftab S. across 2 open FIRs — recommend joint interrogation.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
