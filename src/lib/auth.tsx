import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Role = "admin" | "analyst" | "supervisor";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  password: string; // demo only — plaintext local
  role: Role;
  district?: string;
  createdAt: string;
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  analyst: "Analyst",
  supervisor: "Supervisor (View)",
};

export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  admin: ["users:manage", "cases:create", "cases:edit", "cases:delete", "cases:view", "reports:export", "data:import", "settings:manage"],
  analyst: ["cases:create", "cases:edit", "cases:view", "reports:export", "data:import"],
  supervisor: ["cases:view", "reports:export"],
};

export function can(role: Role | undefined, perm: string): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(perm) ?? false;
}

const DEMO_USERS: AppUser[] = [
  { id: "u-admin", name: "Anand Rajshekar", email: "admin@kavacha.in", password: "admin123", role: "admin", district: "Statewide", createdAt: "2026-01-01" },
  { id: "u-analyst", name: "Kavya Iyer", email: "analyst@kavacha.in", password: "analyst123", role: "analyst", district: "Bengaluru", createdAt: "2026-01-01" },
  { id: "u-supervisor", name: "Rajesh Kumar", email: "supervisor@kavacha.in", password: "view123", role: "supervisor", district: "Mysuru", createdAt: "2026-01-01" },
];

export const DEMO_CREDENTIALS = DEMO_USERS.map(u => ({ email: u.email, password: u.password, role: u.role, name: u.name }));

const USERS_KEY = "namma-kavacha:users:v1";
const SESSION_KEY = "namma-kavacha:session:v1";

interface AuthCtx {
  user: AppUser | null;
  users: AppUser[];
  loading: boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  addUser: (u: Omit<AppUser, "id" | "createdAt">) => { ok: boolean; error?: string };
  updateUser: (id: string, patch: Partial<Omit<AppUser, "id">>) => void;
  removeUser: (id: string) => void;
  can: (perm: string) => boolean;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<AppUser[]>(DEMO_USERS);
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const rawUsers = localStorage.getItem(USERS_KEY);
      const nextUsers: AppUser[] = rawUsers ? JSON.parse(rawUsers) : DEMO_USERS;
      setUsers(nextUsers);
      const rawSess = localStorage.getItem(SESSION_KEY);
      if (rawSess) {
        const { id } = JSON.parse(rawSess);
        const u = nextUsers.find((x) => x.id === id);
        if (u) setUser(u);
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (loading) return;
    try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch { /* ignore */ }
  }, [users, loading]);

  const login: AuthCtx["login"] = useCallback((email, password) => {
    const u = users.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
    if (!u) return { ok: false, error: "Invalid email or password" };
    setUser(u);
    try { localStorage.setItem(SESSION_KEY, JSON.stringify({ id: u.id })); } catch { /* ignore */ }
    return { ok: true };
  }, [users]);

  const logout = useCallback(() => {
    setUser(null);
    try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
  }, []);

  const addUser: AuthCtx["addUser"] = useCallback((u) => {
    if (users.some((x) => x.email.toLowerCase() === u.email.toLowerCase())) {
      return { ok: false, error: "Email already exists" };
    }
    const nu: AppUser = { ...u, id: `u-${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10) };
    setUsers((prev) => [nu, ...prev]);
    return { ok: true };
  }, [users]);

  const updateUser: AuthCtx["updateUser"] = useCallback((id, patch) => {
    setUsers((prev) => prev.map((x) => x.id === id ? { ...x, ...patch } : x));
    setUser((cur) => (cur && cur.id === id ? { ...cur, ...patch } : cur));
  }, []);

  const removeUser: AuthCtx["removeUser"] = useCallback((id) => {
    setUsers((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const value = useMemo<AuthCtx>(() => ({
    user, users, loading, login, logout, addUser, updateUser, removeUser,
    can: (perm) => can(user?.role, perm),
  }), [user, users, loading, login, logout, addUser, updateUser, removeUser]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}
