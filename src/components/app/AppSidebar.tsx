import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, FileSearch, Users, Map, Network,
  BarChart3, Sparkles, ShieldCheck, Bell, Settings,
  ScrollText, UserCog,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/lib/auth";

const primary = [
  { title: "Command Center", url: "/", icon: LayoutDashboard },
  { title: "Case Explorer", url: "/cases", icon: FileSearch },
  { title: "Persons of Interest", url: "/persons", icon: Users },
  { title: "Crime Map", url: "/map", icon: Map },
  { title: "Link Analysis", url: "/links", icon: Network },
];

const intel = [
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Kavacha AI", url: "/copilot", icon: Sparkles },
  { title: "Alerts", url: "/alerts", icon: Bell },
  { title: "Reports", url: "/reports", icon: ScrollText },
];

const admin = [
  { title: "Users & Roles", url: "/admin/users", icon: UserCog, requiresAdmin: true },
  { title: "Access Control", url: "/admin/rbac", icon: ShieldCheck },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const { user } = useAuth();

  const item = (i: { title: string; url: string; icon: React.ComponentType<{ className?: string }>; requiresAdmin?: boolean }) => {
    if (i.requiresAdmin && user?.role !== "admin") return null;
    return (
      <SidebarMenuItem key={i.title}>
        <SidebarMenuButton asChild isActive={pathname === i.url} tooltip={i.title}>
          <Link to={i.url as never} className="flex items-center gap-3">
            <i.icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">{i.title}</span>}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground glow-ring">
            <ShieldCheck className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight gradient-text">Namma Kavacha</span>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Karnataka Police · Intel</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Operations</SidebarGroupLabel>
          <SidebarGroupContent><SidebarMenu>{primary.map(item)}</SidebarMenu></SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Intelligence</SidebarGroupLabel>
          <SidebarGroupContent><SidebarMenu>{intel.map(item)}</SidebarMenu></SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Administration</SidebarGroupLabel>
          <SidebarGroupContent><SidebarMenu>{admin.map(item)}</SidebarMenu></SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        {!collapsed && (
          <div className="px-2 py-2 text-[10px] leading-relaxed text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
              Secure session · TLS 1.3
            </div>
            <div className="mt-1">v0.2.0 · build 2026.07.21</div>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
