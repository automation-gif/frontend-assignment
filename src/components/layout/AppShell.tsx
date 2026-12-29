import { useState, type ReactNode } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DemoStateControl } from "@/components/shared/DemoStateControl";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Sidebar } from "@/components/layout/Sidebar";
import type { Theme } from "@/hooks/useTheme";
import { formatDisplayDate } from "@/lib/work-metrics";
import type { ClientGroup, DemoStateMode, EnrichedWorkItem } from "@/types/work";

interface AppShellProps {
  today: string;
  items: EnrichedWorkItem[];
  clients: ClientGroup[];
  selectedClient: string;
  onSelectClient: (client: string) => void;
  theme: Theme;
  onToggleTheme: () => void;
  demoMode: DemoStateMode;
  onDemoModeChange: (mode: DemoStateMode) => void;
  children: ReactNode;
}

export function AppShell({
  today,
  items,
  clients,
  selectedClient,
  onSelectClient,
  theme,
  onToggleTheme,
  demoMode,
  onDemoModeChange,
  children,
}: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:border-border focus:bg-card focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-foreground focus:shadow-md focus:outline-none focus:ring-2 focus:ring-ring print:hidden"
      >
        Skip to main content
      </a>

      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 border-r border-sidebar-border print:hidden">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <Sidebar
            today={today}
            items={items}
            clients={clients}
            selectedClient={selectedClient}
            onSelectClient={onSelectClient}
            theme={theme}
            onToggleTheme={onToggleTheme}
            demoMode={demoMode}
            onDemoModeChange={onDemoModeChange}
          />
        </div>
      </aside>

      {/* Tablet / Mobile compact top header */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background/95 px-4 py-2.5 backdrop-blur-xs lg:hidden print:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Open workspace navigation"
              >
                <Menu className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72">
              <SheetHeader className="sr-only">
                <SheetTitle>Workspace Navigation</SheetTitle>
              </SheetHeader>
              <Sidebar
                today={today}
                items={items}
                clients={clients}
                selectedClient={selectedClient}
                onSelectClient={onSelectClient}
                theme={theme}
                onToggleTheme={onToggleTheme}
                demoMode={demoMode}
                onDemoModeChange={onDemoModeChange}
                onNavigate={() => setMobileNavOpen(false)}
              />
            </SheetContent>
          </Sheet>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-serif text-base italic text-foreground">
                Workspace
              </span>
              {selectedClient !== "all" && (
                <span className="truncate text-xs text-muted-foreground">
                  / {selectedClient}
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground">
              {formatDisplayDate(today, "EEE, MMM d, yyyy")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <DemoStateControl mode={demoMode} onModeChange={onDemoModeChange} />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </header>

      {/* Main content area */}
      <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 focus:outline-none">
        <div className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
