import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Namma Kavacha" },
      { name: "description", content: "Workspace, security, and integration preferences." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <AppShell eyebrow="Preferences" title="Workspace Settings">
      <div className="space-y-6 p-6">
        <PageHeader title="Settings" description="Personal, security, and system preferences." />

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="glass-panel p-5">
            <h3 className="text-sm font-semibold">Profile</h3>
            <p className="text-xs text-muted-foreground">How you appear across the platform.</p>
            <Separator className="my-4" />
            <div className="space-y-3">
              <div><Label className="text-xs">Display name</Label><Input defaultValue="ACP A. Rajshekar" className="mt-1 bg-input/60" /></div>
              <div><Label className="text-xs">Rank / role</Label><Input defaultValue="Supervisor · Bengaluru City" className="mt-1 bg-input/60" /></div>
              <div><Label className="text-xs">Service email</Label><Input defaultValue="a.rajshekar@ksp.gov.in" className="mt-1 bg-input/60" /></div>
            </div>
          </Card>

          <Card className="glass-panel p-5">
            <h3 className="text-sm font-semibold">Security</h3>
            <p className="text-xs text-muted-foreground">Authentication and session hardening.</p>
            <Separator className="my-4" />
            <div className="space-y-4">
              {[
                { l: "Multi-factor authentication", d: "TOTP + backup codes", on: true },
                { l: "Biometric unlock (mobile)", d: "Face ID / fingerprint", on: true },
                { l: "Session recording", d: "For sensitive workflows", on: false },
                { l: "Auto-logout after 15 min", d: "Idle timeout", on: true },
              ].map((s) => (
                <div key={s.l} className="flex items-center justify-between rounded-md border border-border/50 bg-muted/20 p-3">
                  <div>
                    <div className="text-sm font-medium">{s.l}</div>
                    <div className="text-[11px] text-muted-foreground">{s.d}</div>
                  </div>
                  <Switch defaultChecked={s.on} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="glass-panel p-5">
            <h3 className="text-sm font-semibold">Notifications</h3>
            <p className="text-xs text-muted-foreground">How alerts reach you.</p>
            <Separator className="my-4" />
            <div className="space-y-4">
              {[
                { l: "Critical alerts (SMS)", on: true },
                { l: "Case updates (email)", on: true },
                { l: "Daily digest", on: false },
                { l: "AI Copilot findings", on: true },
              ].map((s) => (
                <div key={s.l} className="flex items-center justify-between">
                  <span className="text-sm">{s.l}</span>
                  <Switch defaultChecked={s.on} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="glass-panel p-5">
            <h3 className="text-sm font-semibold">Integrations</h3>
            <p className="text-xs text-muted-foreground">Connected systems and data feeds.</p>
            <Separator className="my-4" />
            <div className="space-y-3 text-sm">
              {[
                ["CCTNS", "Connected · sync 3 min ago"],
                ["ICJS", "Connected · sync 12 min ago"],
                ["Vahan", "Connected"],
                ["NCRB feed", "Connected"],
                ["Cyber Crime Portal", "Rate limited"],
              ].map(([n, s]) => (
                <div key={n} className="flex items-center justify-between rounded-md border border-border/50 bg-muted/20 p-3">
                  <div>
                    <div className="font-medium">{n}</div>
                    <div className="text-[11px] text-muted-foreground">{s}</div>
                  </div>
                  <Button variant="ghost" size="sm">Manage</Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
