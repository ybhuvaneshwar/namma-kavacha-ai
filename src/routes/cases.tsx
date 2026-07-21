import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { DataToolbar } from "@/components/app/DataToolbar";
import { AppLoader } from "@/components/app/AppLoader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCases, type CaseStatus } from "@/lib/data-store";
import { Search, X } from "lucide-react";

const searchSchema = z.object({ q: z.string().optional() });

export const Route = createFileRoute("/cases")({
  validateSearch: searchSchema,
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

const PAGE_SIZE = 50;

function CasesPage() {
  const { cases, loading } = useCases();
  const { q: initialQ } = Route.useSearch();
  const [q, setQ] = useState(initialQ ?? "");
  const [district, setDistrict] = useState("all");
  const [status, setStatus] = useState("all");
  const [gravity, setGravity] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => { if (initialQ) setQ(initialQ); }, [initialQ]);
  useEffect(() => { setPage(1); }, [q, district, status, gravity]);

  const districts = useMemo(() => Array.from(new Set(cases.map((c) => c.district))).sort(), [cases]);
  const gravities = useMemo(() => Array.from(new Set(cases.map((c) => c.gravity).filter(Boolean))) as string[], [cases]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return cases.filter((c) => {
      if (district !== "all" && c.district !== district) return false;
      if (status !== "all" && c.status !== status) return false;
      if (gravity !== "all" && c.gravity !== gravity) return false;
      if (!needle) return true;
      return (
        c.crimeNo.toLowerCase().includes(needle) ||
        c.caseNo.toLowerCase().includes(needle) ||
        (c.firNo ?? "").toLowerCase().includes(needle) ||
        c.briefFacts.toLowerCase().includes(needle) ||
        c.officer.toLowerCase().includes(needle) ||
        c.victimName.toLowerCase().includes(needle) ||
        c.accusedName.toLowerCase().includes(needle) ||
        c.crimeCategory.toLowerCase().includes(needle) ||
        c.crimeSubType.toLowerCase().includes(needle)
      );
    });
  }, [cases, q, district, status, gravity]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <AppShell eyebrow="Case Explorer" title="FIR Registry">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Case Explorer"
          description={`${cases.length.toLocaleString()} FIRs in the registry. Import an Excel to replace everything, or add a case manually — dashboards, map, and reports update instantly.`}
          actions={<DataToolbar />}
        />

        <Card className="glass-panel p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[280px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search FIR no, brief facts, officer, victim, accused, category…" className="pl-9 bg-input/60" value={q} onChange={(e) => setQ(e.target.value)} />
              {q && (
                <button onClick={() => setQ("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Select value={district} onValueChange={setDistrict}>
              <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All stations</SelectItem>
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
            {gravities.length > 0 && (
              <Select value={gravity} onValueChange={setGravity}>
                <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All gravity</SelectItem>
                  {gravities.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            <div className="ml-auto text-xs text-muted-foreground">{filtered.length.toLocaleString()} of {cases.length.toLocaleString()}</div>
          </div>
        </Card>

        <Card className="glass-panel overflow-hidden">
          {loading ? (
            <div className="p-10 flex justify-center"><AppLoader label="Loading FIR registry…" size={180} /></div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="border-border/60 hover:bg-transparent">
                    <TableHead>FIR No</TableHead>
                    <TableHead>Facts</TableHead>
                    <TableHead>Station</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Officer</TableHead>
                    <TableHead>Victim</TableHead>
                    <TableHead>Accused</TableHead>
                    <TableHead className="text-right">Registered</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((f) => (
                    <TableRow key={f.id} className="border-border/40 hover:bg-muted/30">
                      <TableCell className="font-mono text-[11px]">
                        <div>{f.firNo || f.crimeNo}</div>
                        <div className="text-muted-foreground">{f.caseNo}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium max-w-[280px] truncate">{f.briefFacts}</div>
                        <div className="text-[11px] text-muted-foreground">{f.crimeCategory} · {f.crimeSubType} {f.gravity && `· ${f.gravity}`}</div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{f.policeStation}</TableCell>
                      <TableCell><Badge className={statusColor[f.status]}>{f.status}</Badge></TableCell>
                      <TableCell className="text-sm">{f.officer}</TableCell>
                      <TableCell className="text-sm">{f.victimName} <span className="text-muted-foreground text-[11px]">({f.victimAge}/{f.victimGender})</span></TableCell>
                      <TableCell className="text-sm">{f.accusedName} <span className="text-muted-foreground text-[11px]">({f.accusedAge}/{f.accusedGender})</span></TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">{f.registeredDate}</TableCell>
                    </TableRow>
                  ))}
                  {!rows.length && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-10">
                        No cases match. Adjust filters or import a fresh dataset.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              {pageCount > 1 && (
                <div className="flex items-center justify-between border-t border-border/50 px-4 py-3 text-xs">
                  <div className="text-muted-foreground">Page {page} of {pageCount}</div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Previous</Button>
                    <Button variant="outline" size="sm" disabled={page === pageCount} onClick={() => setPage(p => Math.min(pageCount, p + 1))}>Next</Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
