import { SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, Bell, Command, Sparkles } from "lucide-react";

interface TopBarProps {
  onOpenCopilot: () => void;
  eyebrow?: string;
  title?: string;
}

export function TopBar({ onOpenCopilot, eyebrow = "Command Center", title = "Statewide Situation Overview" }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/70 px-4 backdrop-blur-xl">
      <SidebarTrigger className="text-foreground" />

      <div className="hidden md:flex flex-col leading-tight">
        <span className="text-xs font-medium text-muted-foreground">{eyebrow}</span>
        <span className="text-sm font-semibold tracking-tight">{title}</span>
      </div>


      <div className="ml-auto flex flex-1 max-w-xl items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search FIRs, persons, vehicles, addresses…"
            className="pl-9 pr-14 bg-input/60 border-border"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded border border-border bg-muted/60 px-1.5 py-0.5 text-[10px] text-muted-foreground sm:flex">
            <Command className="h-3 w-3" /> K
          </kbd>
        </div>
      </div>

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
        <Badge
          variant="secondary"
          className="absolute -right-1 -top-1 h-4 min-w-4 px-1 text-[10px] bg-destructive text-destructive-foreground border-0"
        >
          5
        </Badge>
      </Button>

      <div className="flex items-center gap-2 pl-2 border-l border-border">
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
            AR
          </AvatarFallback>
        </Avatar>
        <div className="hidden lg:flex flex-col leading-tight">
          <span className="text-xs font-medium">ACP A. Rajshekar</span>
          <span className="text-[10px] text-muted-foreground">Supervisor · Bengaluru City</span>
        </div>
      </div>
    </header>
  );
}
