import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth, ROLE_LABEL, type Role } from "@/lib/auth";
import { toast } from "sonner";
import { UserPlus, Trash2, Pencil, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/admin/users")({
  head: () => ({
    meta: [
      { title: "Users & Roles — Namma Kavacha" },
      { name: "description", content: "Create users, assign roles, and manage access privileges." },
    ],
  }),
  component: UsersPage,
});

const ROLES: Role[] = ["admin", "analyst", "supervisor"];

function UsersPage() {
  const { users, user, addUser, updateUser, removeUser, can } = useAuth();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "analyst" as Role, district: "" });

  const allowed = can("users:manage");

  const openNew = () => {
    setEditingId(null);
    setForm({ name: "", email: "", password: "", role: "analyst", district: "" });
    setOpen(true);
  };
  const openEdit = (id: string) => {
    const u = users.find((x) => x.id === id);
    if (!u) return;
    setEditingId(id);
    setForm({ name: u.name, email: u.email, password: u.password, role: u.role, district: u.district ?? "" });
    setOpen(true);
  };

  const save = () => {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      toast.error("Name, email, and password are required");
      return;
    }
    if (editingId) {
      updateUser(editingId, form);
      toast.success("User updated");
    } else {
      const r = addUser(form);
      if (!r.ok) { toast.error(r.error ?? "Could not add user"); return; }
      toast.success("User added");
    }
    setOpen(false);
  };

  return (
    <AppShell eyebrow="Administration" title="Users & Roles">
      <div className="space-y-6 p-6">
        <PageHeader
          title="Users & Roles"
          description="Create users, assign roles, and manage what each person can see and do."
          actions={
            allowed ? (
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openNew} size="sm" className="bg-primary text-primary-foreground">
                    <UserPlus className="mr-1.5 h-4 w-4" /> New user
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>{editingId ? "Edit user" : "Create user"}</DialogTitle></DialogHeader>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label className="text-xs">Full name</Label>
                      <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Email</Label>
                      <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Password</Label>
                      <Input type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Role</Label>
                      <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as Role })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">District / Scope</Label>
                      <Input value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} placeholder="Bengaluru" />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={save} className="bg-primary text-primary-foreground">{editingId ? "Save" : "Create"}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            ) : null
          }
        />

        {!allowed && (
          <Card className="glass-panel p-4 border-warning/40">
            <div className="flex items-center gap-2 text-sm text-warning">
              <ShieldCheck className="h-4 w-4" /> Your role is <b>{ROLE_LABEL[user!.role]}</b>. Only Admins can manage users.
            </div>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          {ROLES.map((r) => {
            const count = users.filter((u) => u.role === r).length;
            return (
              <Card key={r} className="glass-panel p-4">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">{ROLE_LABEL[r]}</div>
                <div className="mt-1 text-3xl font-semibold gradient-text">{count}</div>
                <div className="text-xs text-muted-foreground">
                  {r === "admin" && "Full CRUD, user & role management"}
                  {r === "analyst" && "Create / edit cases, run analytics, export"}
                  {r === "supervisor" && "View-only across dashboards & reports"}
                </div>
              </Card>
            );
          })}
        </div>

        <Card className="glass-panel overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>District</TableHead>
                <TableHead>Password</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id} className="border-border/40">
                  <TableCell className="font-medium">{u.name} {u.id === user?.id && <Badge variant="outline" className="ml-2 border-primary/40 text-primary">You</Badge>}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{u.email}</TableCell>
                  <TableCell><Badge className="bg-primary/15 text-primary border-primary/30">{ROLE_LABEL[u.role]}</Badge></TableCell>
                  <TableCell className="text-sm">{u.district || "—"}</TableCell>
                  <TableCell className="font-mono text-xs">{u.password}</TableCell>
                  <TableCell className="text-right">
                    {allowed && (
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(u.id)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { removeUser(u.id); toast("User removed"); }} disabled={u.id === user?.id}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    )}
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
