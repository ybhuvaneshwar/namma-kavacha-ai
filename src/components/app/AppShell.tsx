import { useState, type ReactNode } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app/AppSidebar";
import { TopBar } from "@/components/app/TopBar";
import { CopilotPanel } from "@/components/app/CopilotPanel";

interface AppShellProps {
  eyebrow?: string;
  title?: string;
  children: ReactNode;
}

export function AppShell({ eyebrow, title, children }: AppShellProps) {
  const [copilotOpen, setCopilotOpen] = useState(false);
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col min-w-0">
          <TopBar onOpenCopilot={() => setCopilotOpen(true)} eyebrow={eyebrow} title={title} />
          <main className="flex-1">{children}</main>
        </SidebarInset>
      </div>
      <CopilotPanel open={copilotOpen} onOpenChange={setCopilotOpen} />
    </SidebarProvider>
  );
}
