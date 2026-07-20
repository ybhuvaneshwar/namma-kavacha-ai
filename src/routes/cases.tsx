import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { DataToolbar } from "@/components/app/DataToolbar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCases, type CaseStatus } from "@/lib/data-store";
import { Search } from "lucide-react";

export const Route = createFileRoute("/cases")({
  head: () => ({
    meta: [
      { title: "Case Explorer — Namma Kavacha" },
      { name: "description", content: "Search, filter, and triage FIRs across Karnataka." },
    ],
  }),
  component: CasesPage,
});

const statusColor: Record<CaseStatus, string> = {
  "Under Investigation": "bg-primary/15 text-primary border border-primary/30",
  "Chargesheet Filed": "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  Closed: "bg-muted text-muted-foreground",
};

function CasesPage() {
  const { cases } = useCases();
  const [q, setQ] = useState("");
  const [district, setDistrict] = useState("all");
  const [status, setStatus] = useState("all");

  const districts = useMemo(() => Array.from(new Set(cases.map((c) => c.district))).sort(), [cases]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return cases.filter((c) => {
      if (district !== "all" && c.district !== district) return false;
      if (status !== "all" && c.status !== status) return false;
      if (!needle) return true;
      return (
        c.crimeNo.toLowerCase().includes(needle) ||
        c.caseNo.toLowerCase().includes(needle) ||
        c.briefFacts.toLowerCase().includes(needle) ||
        c.officer.toLowerCase().includes(needle) ||
        c.victimName.toLowerCase().includes(needle) ||
        c.accusedName.toLowerCase().includes(needle)
      );
    });
  }, [cases, q, district, status]);

  return (
    <AppShell eyebrow="Case Explorer" title="FIR Registry">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Case Explorer"
          description={`${cases.length} FIRs in the registry. Import an Excel to replace everything, or add a case manually — dashboards, map, and reports update instantly.`}
          actions={<DataToolbar />}
        />

        <Card className="glass-panel p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[280px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search FIR, brief facts, officer, victim, accused…" className="pl-9 bg-input/60" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <Select value={district} onValueChange={setDistrict}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All districts</SelectItem>
                {districts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="Under Investigation">Under Investigation</SelectItem>
                <SelectItem value="Chargesheet Filed">Chargesheet Filed</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <div className="ml-auto text-xs text-muted-foreground">{filtered.length} of {cases.length}</div>
          </div>
        </Card>

        <Card className="glass-panel overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead>Crime No</TableHead>
                <TableHead>Facts</TableHead>
                <TableHead>District · Station</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Officer</TableHead>
                <TableHead>Victim</TableHead>
                <TableHead>Accused</TableHead>
                <TableHead className="text-right">Registered</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((f) => (
                <TableRow key={f.id} className="border-border/40 hover:bg-muted/30">
                  <TableCell className="font-mono text-[11px]">{f.crimeNo}</TableCell>
                  <TableCell>
                    <div className="font-medium">{f.briefFacts}</div>
                    <div className="text-[11px] text-muted-foreground">{f.crimeCategory} · {f.crimeSubType}</div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    <div>{f.district}</div>
                    <div className="text-[11px]">{f.policeStation}</div>
                  </TableCell>
                  <TableCell><Badge className={statusColor[f.status]}>{f.status}</Badge></TableCell>
                  <TableCell className="text-sm">{f.officer}</TableCell>
                  <TableCell className="text-sm">{f.victimName} <span className="text-muted-foreground text-[11px]">({f.victimAge}/{f.victimGender})</span></TableCell>
                  <TableCell className="text-sm">{f.accusedName} <span className="text-muted-foreground text-[11px]">({f.accusedAge}/{f.accusedGender})</span></TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground">{f.registeredDate}</TableCell>
                </TableRow>
              ))}
              {!filtered.length && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-10">
                    No cases match. Adjust filters or import a fresh dataset.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </AppShell>
  );
}
