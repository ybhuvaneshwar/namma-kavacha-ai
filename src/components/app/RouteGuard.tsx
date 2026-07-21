import { useEffect, type ReactNode } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { AppLoader } from "@/components/app/AppLoader";

const PUBLIC_ROUTES = new Set(["/login"]);

export function RouteGuard({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const isPublic = PUBLIC_ROUTES.has(pathname);

  useEffect(() => {
    if (loading) return;
    if (!user && !isPublic) navigate({ to: "/login" });
  }, [loading, user, isPublic, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <AppLoader label="Initialising secure session…" />
      </div>
    );
  }
  if (!user && !isPublic) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <AppLoader label="Redirecting to sign in…" />
      </div>
    );
  }
  return <>{children}</>;
}
