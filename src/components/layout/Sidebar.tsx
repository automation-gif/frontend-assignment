import { Calendar, CheckSquare, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DemoStateControl } from "@/components/shared/DemoStateControl";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import type { Theme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { formatFullDate } from "@/lib/work-metrics";
import type { ClientGroup, DemoStateMode, EnrichedWorkItem } from "@/types/work";

interface SidebarProps {
  today: string;
  items: EnrichedWorkItem[];
  clients: ClientGroup[];
  selectedClient: string;
  onSelectClient: (client: string) => void;
  theme: Theme;
  onToggleTheme: () => void;
  demoMode: DemoStateMode;
  onDemoModeChange: (mode: DemoStateMode) => void;
  onNavigate?: () => void;
}

export function Sidebar({
  today,
  items,
  clients,
  selectedClient,
  onSelectClient,
  theme,
  onToggleTheme,
  demoMode,
  onDemoModeChange,
  onNavigate,
}: SidebarProps) {
  const clientStats = new Map<
    string,
    { total: number; urgentOrLate: number }
  >();

  for (const client of clients) {
    clientStats.set(client.name, { total: 0, urgentOrLate: 0 });
  }

  for (const item of items) {
    const entry = clientStats.get(item.client) ?? { total: 0, urgentOrLate: 0 };
    entry.total += 1;
    if (item.isOverdue || item.isBlocked) {
      entry.urgentOrLate += 1;
    }
    clientStats.set(item.client, entry);
  }

  const handleSelect = (client: string) => {
    onSelectClient(client);
    onNavigate?.();
  };

  return (
    <div className="flex h-full flex-col justify-between bg-sidebar text-sidebar-foreground">
      <div className="p-5">
        {/* Workspace brand */}
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground shadow-xs">
              <Layers className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="font-serif text-lg italic leading-none text-foreground truncate">
                Workspace
              </div>
              <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Production Studio
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav aria-label="Workspace navigation" className="mt-5 space-y-6">
          <div>
            <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Queue
            </p>
            <button
              type="button"
              onClick={() => handleSelect("all")}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors cursor-pointer",
                selectedClient === "all"
                  ? "bg-card text-foreground font-medium shadow-xs border border-border"
                  : "text-sidebar-foreground/80 hover:bg-accent/70 hover:text-foreground",
              )}
            >
              <span className="flex items-center gap-2 min-w-0">
                <CheckSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="truncate">All Work</span>
              </span>
              <Badge
                variant="muted"
                className="font-mono text-[11px] px-1.5 py-0"
              >
                {items.length}
              </Badge>
            </button>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between px-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Clients
              </p>
              <span className="font-mono text-[10px] text-muted-foreground">
                {clients.length}
              </span>
            </div>

            <div className="space-y-0.5">
              {clients.map((client) => {
                const stats = clientStats.get(client.name) ?? {
                  total: 0,
                  urgentOrLate: 0,
                };
                const isActive = selectedClient === client.name;
                return (
                  <button
                    key={client.name}
                    type="button"
                    onClick={() =>
                      handleSelect(isActive ? "all" : client.name)
                    }
                    className={cn(
                      "group flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors cursor-pointer",
                      isActive
                        ? "bg-card text-foreground font-medium shadow-xs border border-border"
                        : "text-sidebar-foreground/80 hover:bg-accent/70 hover:text-foreground",
                    )}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full",
                          stats.urgentOrLate > 0
                            ? "bg-red-500 dark:bg-red-400"
                            : "bg-muted-foreground/40",
                        )}
                        aria-hidden="true"
                      />
                      <span className="truncate">{client.name}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      {stats.urgentOrLate > 0 && (
                        <span
                          className="font-mono text-[10px] font-medium text-red-600 dark:text-red-400"
                          title={`${stats.urgentOrLate} overdue or blocked`}
                        >
                          {stats.urgentOrLate}!
                        </span>
                      )}
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {stats.total}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      {/* Sidebar footer */}
      <div className="p-4 pt-2 space-y-3">
        <Separator />
        <div className="flex items-center gap-2 rounded-md bg-muted/60 px-2.5 py-2 text-xs text-muted-foreground">
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/80">
              Assignment Date
            </div>
            <div className="font-medium text-foreground truncate">
              {formatFullDate(today)}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 lg:hidden">
          <DemoStateControl mode={demoMode} onModeChange={onDemoModeChange} />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} showLabel />
        </div>
      </div>
    </div>
  );
}
