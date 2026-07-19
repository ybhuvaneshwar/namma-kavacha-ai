import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app/AppSidebar";
import { TopBar } from "@/components/app/TopBar";
import { Dashboard } from "@/components/app/Dashboard";
import { CopilotPanel } from "@/components/app/CopilotPanel";

export const Route = createFileRoute("/")({
  component: CommandCenter,
});

function CommandCenter() {
  const [copilotOpen, setCopilotOpen] = useState(false);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col min-w-0">
          <TopBar onOpenCopilot={() => setCopilotOpen(true)} />
          <main className="flex-1">
            <Dashboard />
          </main>
        </SidebarInset>
      </div>
      <CopilotPanel open={copilotOpen} onOpenChange={setCopilotOpen} />
    </SidebarProvider>
  );
}
