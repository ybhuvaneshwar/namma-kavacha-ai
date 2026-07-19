import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { recentFIRs, type Severity, type CaseStatus } from "@/lib/mock-data";
import { FileDown, Filter, Plus, Search } from "lucide-react";

export const Route = createFileRoute("/cases")({
  head: () => ({
    meta: [
      { title: "Case Explorer — Namma Kavacha" },
      { name: "description", content: "Search, filter, and triage FIRs across Karnataka." },
    ],
  }),
  component: CasesPage,
});

const severityColor: Record<Severity, string> = {
  Low: "bg-muted text-muted-foreground",
  Medium: "bg-blue-500/15 text-blue-300 border border-blue-500/30",
  High: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
  Critical: "bg-destructive/20 text-destructive-foreground border border-destructive/40",
};

const statusColor: Record<CaseStatus, string> = {
  "Under Investigation": "bg-primary/15 text-primary border border-primary/30",
  Chargesheeted: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  Closed: "bg-muted text-muted-foreground",
  "Pending Trial": "bg-purple-500/15 text-purple-300 border border-purple-500/30",
};

function CasesPage() {
  return (
    <AppShell eyebrow="Case Explorer" title="FIR Registry & Triage">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Case Explorer"
          description="Every FIR across Karnataka in one triage board. Filter, prioritize, and drill in."
          actions={
            <>
              <Button variant="outline" size="sm"><FileDown className="mr-1.5 h-4 w-4" /> Export</Button>
              <Button size="sm" className="bg-primary text-primary-foreground"><Plus className="mr-1.5 h-4 w-4" /> New FIR</Button>
            </>
          }
        />

        <Card className="glass-panel p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[280px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search FIR number, title, officer…" className="pl-9 bg-input/60" />
            </div>
            <Select defaultValue="all">
              <SelectTrigger className="w-[170px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All districts</SelectItem>
                <SelectItem value="blr">Bengaluru City</SelectItem>
                <SelectItem value="mys">Mysuru</SelectItem>
                <SelectItem value="mng">Mangaluru</SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="all">
              <SelectTrigger className="w-[170px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="ui">Under Investigation</SelectItem>
                <SelectItem value="cs">Chargesheeted</SelectItem>
                <SelectItem value="pt">Pending Trial</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm"><Filter className="mr-1.5 h-4 w-4" /> More filters</Button>
          </div>
        </Card>

        <Card className="glass-panel overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead>FIR Number</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>District / PS</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Officer</TableHead>
                <TableHead className="text-right">Sections</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentFIRs.map((f) => (
                <TableRow key={f.id} className="border-border/40 cursor-pointer hover:bg-muted/30">
                  <TableCell className="font-mono text-xs">{f.firNumber}</TableCell>
                  <TableCell className="font-medium">{f.title}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    <div>{f.district}</div>
                    <div className="text-[11px]">{f.policeStation}</div>
                  </TableCell>
                  <TableCell><Badge className={statusColor[f.status]}>{f.status}</Badge></TableCell>
                  <TableCell><Badge className={severityColor[f.severity]}>{f.severity}</Badge></TableCell>
                  <TableCell className="text-sm">{f.officer}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-wrap justify-end gap-1">
                      {f.actSections.map((s) => (
                        <span key={s} className="rounded border border-border/60 bg-muted/40 px-1.5 py-0.5 text-[10px] font-mono">
                          {s}
                        </span>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </AppShell>
  );
}
