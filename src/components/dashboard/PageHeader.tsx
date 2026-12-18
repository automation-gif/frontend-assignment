import { CalendarDays, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DemoStateControl } from "@/components/shared/DemoStateControl";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import type { Theme } from "@/hooks/useTheme";
import { formatFullDate } from "@/lib/work-metrics";
import type { AttentionMetrics, DemoStateMode } from "@/types/work";

interface PageHeaderProps {
  today: string;
  metrics: AttentionMetrics;
  clientCount: number;
  selectedClient: string;
  onClearClient: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  demoMode: DemoStateMode;
  onDemoModeChange: (mode: DemoStateMode) => void;
}

export function PageHeader({
  today,
  metrics,
  clientCount,
  selectedClient,
  onClearClient,
  theme,
  onToggleTheme,
  demoMode,
  onDemoModeChange,
}: PageHeaderProps) {
  const isScoped = selectedClient !== "all";

  return (
    <header className="flex flex-col gap-4 border-b border-border pb-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Production Queue
            </span>
            <span className="text-muted-foreground/40">·</span>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5" />
              <span>Today: {formatFullDate(today)}</span>
            </span>
            {demoMode !== "normal" && (
              <Badge variant="warning" className="text-[11px]">
                Demo Mode: {demoMode === "empty" ? "Empty (0)" : "Overloaded (5×)"}
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
              All Work
            </h1>
            {isScoped && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-foreground">
                <span>{selectedClient}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={onClearClient}
                  aria-label={`Clear ${selectedClient} filter`}
                  className="h-4 w-4 rounded-full p-0 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>

          <p className="text-sm text-muted-foreground max-w-2xl">
            {isScoped
              ? `${metrics.total} jobs for ${selectedClient} (${metrics.active} active, ${metrics.done} completed).`
              : `${metrics.total} jobs across ${clientCount} clients (${metrics.active} active, ${metrics.done} completed). Surface late, blocked, and urgent work first.`}
          </p>
        </div>

        {/* Desktop utility controls */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <DemoStateControl mode={demoMode} onModeChange={onDemoModeChange} />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>
    </header>
  );
}
