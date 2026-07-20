import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useCases } from "@/lib/data-store";
import { Search, ShieldAlert, User } from "lucide-react";

export const Route = createFileRoute("/persons")({
  head: () => ({
    meta: [
      { title: "Persons — Namma Kavacha" },
      { name: "description", content: "Victims and accused persons drawn from live FIR data." },
    ],
  }),
  component: PersonsPage,
});

type Kind = "accused" | "victim";
interface PersonRow {
  key: string;
  name: string;
  kind: Kind;
  age: number;
  gender: string;
  linkedCases: string[];
  districts: string[];
}

function PersonsPage() {
  const { cases } = useCases();
  const [tab, setTab] = useState<Kind | "all">("all");
  const [q, setQ] = useState("");

  const people = useMemo<PersonRow[]>(() => {
    const map = new Map<string, PersonRow>();
    const add = (name: string, kind: Kind, age: number, gender: string, caseNo: string, district: string) => {
      if (!name) return;
      const k = `${kind}:${name.toLowerCase()}`;
      const cur = map.get(k);
      if (cur) {
        if (!cur.linkedCases.includes(caseNo)) cur.linkedCases.push(caseNo);
        if (!cur.districts.includes(district)) cur.districts.push(district);
      } else {
        map.set(k, { key: k, name, kind, age, gender, linkedCases: [caseNo], districts: [district] });
      }
    };
    for (const c of cases) {
      add(c.victimName, "victim", c.victimAge, c.victimGender, c.caseNo, c.district);
      add(c.accusedName, "accused", c.accusedAge, c.accusedGender, c.caseNo, c.district);
    }
    return Array.from(map.values()).sort((a, b) => b.linkedCases.length - a.linkedCases.length);
  }, [cases]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return people.filter((p) => {
      if (tab !== "all" && p.kind !== tab) return false;
      if (!needle) return true;
      return p.name.toLowerCase().includes(needle);
    });
  }, [people, q, tab]);

  return (
    <AppShell eyebrow="Intelligence" title="Persons">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Persons"
          description="Every victim and accused person, aggregated across the FIR registry."
          actions={
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search name…" className="pl-9 bg-input/60 w-64" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          }
        />

        <Tabs value={tab} onValueChange={(v) => setTab(v as Kind | "all")}>
          <TabsList>
            <TabsTrigger value="all">All ({people.length})</TabsTrigger>
            <TabsTrigger value="accused">Accused ({people.filter((p) => p.kind === "accused").length})</TabsTrigger>
            <TabsTrigger value="victim">Victims ({people.filter((p) => p.kind === "victim").length})</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <Card key={p.key} className="glass-panel p-5 hover:border-primary/40 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-11 w-11 ring-2 ring-primary/30">
                    <AvatarFallback className="bg-primary/20 text-primary font-semibold">
                      {p.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-xs text-muted-foreground">Age {p.age} · {p.gender === "F" ? "Female" : "Male"}</div>
                  </div>
                </div>
                <Badge className={p.kind === "accused" ? "bg-destructive/15 text-destructive-foreground border border-destructive/40" : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"}>
                  {p.kind === "accused" ? <><ShieldAlert className="mr-1 h-3 w-3" />Accused</> : <><User className="mr-1 h-3 w-3" />Victim</>}
                </Badge>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/50 pt-3 text-xs">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Linked cases</div>
                  <div className="text-lg font-semibold">{p.linkedCases.length}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Districts</div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {p.districts.map((d) => (
                      <span key={d} className="rounded border border-border/60 bg-muted/40 px-1.5 py-0.5 text-[10px]">{d}</span>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ))}
          {!filtered.length && (
            <Card className="glass-panel p-10 md:col-span-2 xl:col-span-3 text-center text-sm text-muted-foreground">
              No people match — try importing a fresh dataset.
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
