import { AlertCircle, Ban, CalendarClock, Flame } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { AttentionMetrics, WorkFilters } from "@/types/work";

export type SummaryCardKey = "overdue" | "blocked" | "due_today" | "urgent";

interface AttentionSummaryProps {
  metrics: AttentionMetrics;
  activeCard: SummaryCardKey | null;
  onCardClick: (key: SummaryCardKey) => void;
  todayFormatted: string;
}

export function getActiveSummaryCard(filters: WorkFilters): SummaryCardKey | null {
  if (
    filters.dueState === "overdue" &&
    filters.status === "all" &&
    filters.priority === "all"
  ) {
    return "overdue";
  }
  if (
    filters.status === "blocked" &&
    filters.dueState === "all" &&
    filters.priority === "all"
  ) {
    return "blocked";
  }
  if (
    filters.dueState === "today" &&
    filters.status === "all" &&
    filters.priority === "all"
  ) {
    return "due_today";
  }
  if (
    filters.priority === "urgent" &&
    filters.status === "all" &&
    filters.dueState === "all" &&
    filters.hideDone
  ) {
    return "urgent";
  }
  return null;
}

export function AttentionSummary({
  metrics,
  activeCard,
  onCardClick,
  todayFormatted,
}: AttentionSummaryProps) {
  const cards: Array<{
    key: SummaryCardKey;
    label: string;
    count: number;
    description: string;
    icon: typeof AlertCircle;
    accentClass: string;
    activeClass: string;
    badgeClass: string;
  }> = [
    {
      key: "overdue",
      label: "Overdue",
      count: metrics.overdue,
      description: `Due before ${todayFormatted}, unfinished`,
      icon: AlertCircle,
      accentClass: "text-red-600 dark:text-red-400",
      activeClass:
        "border-red-500/70 ring-2 ring-red-500/20 dark:border-red-500/60",
      badgeClass:
        "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300",
    },
    {
      key: "blocked",
      label: "Blocked",
      count: metrics.blocked,
      description: "Waiting on intervention",
      icon: Ban,
      accentClass: "text-amber-600 dark:text-amber-400",
      activeClass:
        "border-amber-500/70 ring-2 ring-amber-500/20 dark:border-amber-500/60",
      badgeClass:
        "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
    },
    {
      key: "due_today",
      label: "Due Today",
      count: metrics.dueToday,
      description: `Scheduled for ${todayFormatted}`,
      icon: CalendarClock,
      accentClass: "text-blue-600 dark:text-blue-400",
      activeClass:
        "border-blue-500/70 ring-2 ring-blue-500/20 dark:border-blue-500/60",
      badgeClass:
        "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
    },
    {
      key: "urgent",
      label: "Urgent",
      count: metrics.urgent,
      description: "Urgent priority, unfinished",
      icon: Flame,
      accentClass: "text-rose-600 dark:text-rose-400",
      activeClass:
        "border-rose-500/70 ring-2 ring-rose-500/20 dark:border-rose-500/60",
      badgeClass:
        "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
    },
  ];

  return (
    <section aria-label="Attention summary" className="space-y-2">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const isActive = activeCard === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => onCardClick(card.key)}
              aria-pressed={isActive}
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg cursor-pointer group"
            >
              <Card
                className={cn(
                  "h-full p-4 transition-all hover:border-foreground/25 hover:shadow-sm",
                  isActive && card.activeClass,
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                    {card.label}
                  </span>
                  <span
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-md",
                      card.badgeClass,
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span
                    className={cn(
                      "font-mono text-2xl sm:text-3xl font-semibold tracking-tight",
                      card.count > 0 ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {card.count}
                  </span>
                  {isActive && (
                    <span className="text-[11px] font-medium text-foreground underline underline-offset-2">
                      Filtered
                    </span>
                  )}
                </div>

                <p className="mt-1.5 text-[11px] text-muted-foreground truncate">
                  {card.description}
                </p>
              </Card>
            </button>
          );
        })}
      </div>

      <p className="text-[11px] text-muted-foreground">
        Counts reflect independent criteria and may overlap (e.g., an overdue job can also be blocked or urgent). Click a card to filter the table below.
      </p>
    </section>
  );
}
