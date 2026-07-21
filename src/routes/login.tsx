import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SplineBackground } from "@/components/app/SplineBackground";
import { useAuth, DEMO_CREDENTIALS, ROLE_LABEL } from "@/lib/auth";
import { ShieldCheck, LogIn, Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Namma Kavacha" },
      { name: "description", content: "Secure sign in for Karnataka Police crime intelligence platform." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/" });
  }, [loading, user, navigate]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = login(email.trim(), password);
    setSubmitting(false);
    if (!res.ok) {
      toast.error(res.error ?? "Sign in failed");
      return;
    }
    toast.success("Welcome back");
    navigate({ to: "/" });
  };

  const fillDemo = (e: string, p: string) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden">
      <SplineBackground />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
        <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2">
          <div className="hidden lg:block">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs uppercase tracking-widest text-primary">
              <ShieldCheck className="h-3.5 w-3.5" /> Karnataka Police · Intel
            </div>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
              <span className="gradient-text">Namma Kavacha</span>
              <span className="block text-foreground">Crime Intelligence, Reimagined.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm text-muted-foreground">
              An AI-augmented investigative platform — FIR analytics, geospatial hotspots,
              link analysis and copilot reasoning. Signed, audited, and role-scoped.
            </p>
            <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
              <Sparkles className="h-4 w-4 text-accent" /> Powered by Lovable AI Gateway
            </div>
          </div>

          <Card className="glass-panel p-6 md:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground glow-ring">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold">Secure sign in</div>
                <div className="text-xs text-muted-foreground">TLS 1.3 · Audited</div>
              </div>
            </div>

            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Email</Label>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required autoComplete="email" placeholder="you@kavacha.in" className="bg-input/60" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Password</Label>
                <Input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required autoComplete="current-password" placeholder="••••••••" className="bg-input/60" />
              </div>
              <Button type="submit" disabled={submitting} className="w-full bg-primary text-primary-foreground">
                <LogIn className="mr-1.5 h-4 w-4" /> Sign in
              </Button>
            </form>

            <div className="mt-6 border-t border-border/50 pt-4">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Demo credentials</div>
              <div className="mt-2 space-y-2">
                {DEMO_CREDENTIALS.map((d) => (
                  <button
                    key={d.email}
                    type="button"
                    onClick={() => fillDemo(d.email, d.password)}
                    className="flex w-full items-center justify-between rounded-md border border-border/60 bg-muted/30 px-3 py-2 text-left text-xs transition hover:border-primary/50 hover:bg-primary/10"
                  >
                    <div>
                      <div className="font-medium">{d.name}</div>
                      <div className="text-muted-foreground">{d.email} · {d.password}</div>
                    </div>
                    <Badge variant="outline" className="border-primary/30 text-primary">{ROLE_LABEL[d.role]}</Badge>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[10px] text-muted-foreground">
                Click a card to auto-fill. Demo only — replace with SSO for production.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </main>
  );
}
