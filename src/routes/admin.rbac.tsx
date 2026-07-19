import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { auditLog, roles } from "@/lib/mock-data";
import { ShieldCheck, UserPlus, Lock } from "lucide-react";

export const Route = createFileRoute("/admin/rbac")({
  head: () => ({
    meta: [
      { title: "Access Control — Namma Kavacha" },
      { name: "description", content: "Role-based access, permission matrix, and audit log." },
    ],
  }),
  component: RbacPage,
});

function RbacPage() {
  return (
    <AppShell eyebrow="Administration" title="Access Control (RBAC)">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Access Control"
          description="Least-privilege roles, MFA-ready enrollment, and full audit trail."
          actions={
            <>
              <Button variant="outline" size="sm"><Lock className="mr-1.5 h-4 w-4" /> Force MFA</Button>
              <Button size="sm" className="bg-primary text-primary-foreground"><UserPlus className="mr-1.5 h-4 w-4" /> Invite user</Button>
            </>
          }
        />

        <div className="grid gap-4 md:grid-cols-4">
          {roles.map((r) => (
            <Card key={r.role} className="glass-panel p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold">{r.role}</span>
              </div>
              <div className="mt-3 text-3xl font-semibold gradient-text">{r.users.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">users · {r.scope}</div>
              <div className="mt-3 flex flex-wrap gap-1 border-t border-border/50 pt-3">
                {r.permissions.map((p) => (
                  <span key={p} className="rounded border border-border/60 bg-muted/30 px-1.5 py-0.5 text-[10px] font-mono">{p}</span>
                ))}
              </div>
            </Card>
          ))}
        </div>

        <Card className="glass-panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-border/50 p-4">
            <div>
              <h3 className="text-sm font-semibold">Audit log</h3>
              <p className="text-xs text-muted-foreground">Immutable, cryptographically signed events.</p>
            </div>
            <Badge variant="outline" className="text-[10px]">Live</Badge>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>IP</TableHead>
                <TableHead className="text-right">When</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLog.map((l) => (
                <TableRow key={l.id} className="border-border/40">
                  <TableCell className="font-medium">{l.who}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{l.action}</TableCell>
                  <TableCell className="font-mono text-xs">{l.ip}</TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground">{l.when}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </AppShell>
  );
}
