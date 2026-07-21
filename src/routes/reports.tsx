import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCases, type CaseRecord } from "@/lib/data-store";
import { useAuth } from "@/lib/auth";
import { exportCasesToExcel } from "@/lib/excel";
import { toast } from "sonner";
import { FileText, Download, FileDown } from "lucide-react";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports — Namma Kavacha" },
      { name: "description", content: "Compiled investigative, analytics, and compliance reports." },
    ],
  }),
  component: ReportsPage,
});

interface ReportDef {
  id: string;
  title: string;
  type: "Recurring" | "Investigation" | "Intelligence" | "Compliance" | "Analytics";
  description: string;
  select: (all: CaseRecord[]) => CaseRecord[];
  filename: string;
}

const typeColor: Record<string, string> = {
  Recurring: "bg-primary/15 text-primary border-primary/30",
  Investigation: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Intelligence: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  Compliance: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Analytics: "bg-blue-500/15 text-blue-300 border-blue-500/30",
};

function csvEscape(v: unknown) {
  const s = String(v ?? "");
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function downloadCSV(rows: CaseRecord[], filename: string) {
  if (!rows.length) { toast.error("No matching rows to export"); return; }
  const cols: (keyof CaseRecord)[] = ["firNo", "crimeNo", "caseNo", "registeredDate", "policeStation", "district", "officer", "crimeCategory", "crimeSubType", "gravity", "status", "briefFacts", "victimName", "accusedName"];
  const head = cols.join(",");
  const body = rows.map((r) => cols.map((c) => csvEscape(r[c])).join(",")).join("\n");
  const blob = new Blob([head + "\n" + body], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

function ReportsPage() {
  const { cases } = useCases();
  const { can } = useAuth();
  const allowed = can("reports:export");

  const reports = useMemo<ReportDef[]>(() => [
    {
      id: "r-all", type: "Recurring", title: "Full FIR Registry", filename: "fir-registry",
      description: "Complete snapshot of every FIR currently in the system.",
      select: (a) => a,
    },
    {
      id: "r-open", type: "Investigation", title: "Open Investigations",
      filename: "open-investigations",
      description: "All FIRs still under investigation.",
      select: (a) => a.filter((c) => c.status === "Under Investigation"),
    },
    {
      id: "r-cs", type: "Compliance", title: "Chargesheet Progress",
      filename: "chargesheet-filed",
      description: "FIRs where chargesheet has been filed.",
      select: (a) => a.filter((c) => c.status === "Chargesheet Filed"),
    },
    {
      id: "r-cyber", type: "Intelligence", title: "Cyber Fraud Digest",
      filename: "cyber-fraud",
      description: "All cases classified as cyber fraud or identity theft.",
      select: (a) => a.filter((c) => /cyber|fraud|identity/i.test(c.crimeCategory + c.crimeSubType)),
    },
    {
      id: "r-serious", type: "Analytics", title: "Serious Offences",
      filename: "serious-offences",
      description: "Cases marked with gravity: Serious.",
      select: (a) => a.filter((c) => c.gravity === "Serious"),
    },
    {
      id: "r-recent", type: "Recurring", title: "Last 30 days",
      filename: "last-30-days",
      description: "FIRs registered in the most recent 30 days present in the data.",
      select: (a) => {
        const dates = a.map(c => c.registeredDate).sort();
        if (!dates.length) return [];
        const max = new Date(dates[dates.length - 1]);
        const cutoff = new Date(max); cutoff.setDate(cutoff.getDate() - 30);
        const cutoffStr = cutoff.toISOString().slice(0, 10);
        return a.filter((c) => c.registeredDate >= cutoffStr);
      },
    },
  ], []);

  return (
    <AppShell eyebrow="Reports" title="Report Library">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Reports"
          description={`Generate signed, timestamped exports directly from the current dataset (${cases.length.toLocaleString()} FIRs).`}
          actions={
            <Button
              size="sm"
              onClick={() => { exportCasesToExcel(cases); toast.success("Full dataset exported (Excel)"); }}
              disabled={!allowed}
              className="bg-primary text-primary-foreground"
            >
              <FileDown className="mr-1.5 h-4 w-4" /> Export all (Excel)
            </Button>
          }
        />

        {!allowed && (
          <Card className="glass-panel p-4 border-warning/40 text-sm text-warning">
            Your role does not have export permission.
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {reports.map((r) => {
            const rows = r.select(cases);
            return (
              <Card key={r.id} className="glass-panel p-5 hover:border-primary/40 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-md bg-primary/15 text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Badge className={typeColor[r.type]}>{r.type}</Badge>
                    <h3 className="mt-2 text-sm font-semibold leading-snug">{r.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{r.description}</p>
                    <div className="mt-2 text-[11px] text-muted-foreground">
                      <span className="font-mono">{rows.length.toLocaleString()}</span> matching FIRs
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex gap-2 border-t border-border/50 pt-3">
                  <Button
                    variant="outline" size="sm" className="flex-1"
                    disabled={!allowed}
                    onClick={() => { exportCasesToExcel(rows, `${r.filename}.xlsx`); toast.success(`Exported ${rows.length} rows (Excel)`); }}
                  >
                    <Download className="mr-1.5 h-4 w-4" /> Excel
                  </Button>
                  <Button
                    variant="ghost" size="sm"
                    disabled={!allowed}
                    onClick={() => { downloadCSV(rows, `${r.filename}.csv`); toast.success(`Exported ${rows.length} rows (CSV)`); }}
                  >
                    CSV
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
