import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Search, Bell, Command, Sparkles, LogOut, User as UserIcon } from "lucide-react";
import { useAuth, ROLE_LABEL } from "@/lib/auth";

interface TopBarProps {
  onOpenCopilot: () => void;
  eyebrow?: string;
  title?: string;
}

export function TopBar({ onOpenCopilot, eyebrow = "Command Center", title = "Statewide Situation Overview" }: TopBarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const runSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = q.trim();
    navigate({ to: "/cases", search: query ? { q: query } as never : undefined });
  };

  const initials = user?.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() ?? "?";

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/70 px-4 backdrop-blur-xl">
      <SidebarTrigger className="text-foreground" />

      <div className="hidden md:flex flex-col leading-tight">
        <span className="text-xs font-medium text-muted-foreground">{eyebrow}</span>
        <span className="text-sm font-semibold tracking-tight">{title}</span>
      </div>

      <form onSubmit={runSearch} className="ml-auto flex flex-1 max-w-xl items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search FIR no, brief facts, officer, victim, accused…"
            className="pl-9 pr-14 bg-input/60 border-border"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded border border-border bg-muted/60 px-1.5 py-0.5 text-[10px] text-muted-foreground sm:flex">
            <Command className="h-3 w-3" /> ⏎
          </kbd>
        </div>
      </form>

      <Button
        size="sm"
        onClick={onOpenCopilot}
        className="bg-primary text-primary-foreground hover:opacity-90 shadow-[var(--shadow-glow)]"
      >
        <Sparkles className="mr-1.5 h-4 w-4" />
        AI Copilot
      </Button>

      <Button variant="ghost" size="icon" className="relative">
        <Bell className="h-4 w-4" />
        <Badge variant="secondary" className="absolute -right-1 -top-1 h-4 min-w-4 px-1 text-[10px] bg-destructive text-destructive-foreground border-0">5</Badge>
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 pl-2 border-l border-border outline-none">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">{initials}</AvatarFallback>
            </Avatar>
            <div className="hidden lg:flex flex-col leading-tight text-left">
              <span className="text-xs font-medium">{user?.name ?? "Guest"}</span>
              <span className="text-[10px] text-muted-foreground">{user ? ROLE_LABEL[user.role] : "Not signed in"} · {user?.district ?? ""}</span>
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate({ to: "/admin/users" })}>
            <UserIcon className="mr-2 h-4 w-4" /> Users & Roles
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => { logout(); navigate({ to: "/login" }); }}>
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
