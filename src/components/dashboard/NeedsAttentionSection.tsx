import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OwnerAvatars } from "@/components/shared/OwnerAvatars";
import { PriorityBadge } from "@/components/shared/PriorityBadge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "@/lib/utils";
import { formatDisplayDate } from "@/lib/work-metrics";
import type { AttentionCategory, EnrichedWorkItem } from "@/types/work";

interface NeedsAttentionSectionProps {
  items: EnrichedWorkItem[];
  onSelectItem: (item: EnrichedWorkItem) => void;
}

type TierFilter = "all" | "overdue" | "blocked" | "urgent" | "due_today";

const DEFAULT_VISIBLE_COUNT = 6;

function getTierAccent(category: AttentionCategory | null): {
  bar: string;
  label: string;
  badgeVariant: "danger" | "warning" | "info";
} {
  switch (category) {
    case "overdue_blocked":
      return {
        bar: "bg-red-600 dark:bg-red-500",
        label: "Overdue & Blocked",
        badgeVariant: "danger",
      };
    case "overdue":
      return {
        bar: "bg-red-500 dark:bg-red-400",
        label: "Overdue",
        badgeVariant: "danger",
      };
    case "blocked":
      return {
        bar: "bg-amber-500 dark:bg-amber-400",
        label: "Blocked",
        badgeVariant: "warning",
      };
    case "urgent":
      return {
        bar: "bg-rose-500 dark:bg-rose-400",
        label: "Urgent",
        badgeVariant: "danger",
      };
    case "due_today":
    default:
      return {
        bar: "bg-blue-500 dark:bg-blue-400",
        label: "Due Today",
        badgeVariant: "info",
      };
  }
}

export function NeedsAttentionSection({
  items,
  onSelectItem,
}: NeedsAttentionSectionProps) {
  const [tier, setTier] = useState<TierFilter>("all");
  const [expanded, setExpanded] = useState(false);

  const counts = useMemo(() => {
    let overdue = 0;
    let blocked = 0;
    let urgent = 0;
    let dueToday = 0;

    for (const item of items) {
      if (
        item.attentionCategory === "overdue_blocked" ||
        item.attentionCategory === "overdue"
      ) {
        overdue += 1;
      } else if (item.attentionCategory === "blocked") {
        blocked += 1;
      } else if (item.attentionCategory === "urgent") {
        urgent += 1;
      } else if (item.attentionCategory === "due_today") {
        dueToday += 1;
      }
    }
    return { overdue, blocked, urgent, dueToday };
  }, [items]);

  // If a previously selected tier becomes empty (e.g. after switching client scope),
  // fall back cleanly to "all" so we never render an empty card.
  const activeTier: TierFilter =
    tier !== "all" &&
    ((tier === "overdue" && counts.overdue === 0) ||
      (tier === "blocked" && counts.blocked === 0) ||
      (tier === "urgent" && counts.urgent === 0) ||
      (tier === "due_today" && counts.dueToday === 0))
      ? "all"
      : tier;

  const filteredItems = useMemo(() => {
    if (activeTier === "all") return items;
    if (activeTier === "overdue") {
      return items.filter(
        (i) =>
          i.attentionCategory === "overdue_blocked" ||
          i.attentionCategory === "overdue",
      );
    }
    return items.filter((i) => i.attentionCategory === activeTier);
  }, [items, activeTier]);

  const visibleItems = expanded
    ? filteredItems
    : filteredItems.slice(0, DEFAULT_VISIBLE_COUNT);
  const hasMore = filteredItems.length > DEFAULT_VISIBLE_COUNT;

  if (items.length === 0) {
    return (
      <section aria-label="Needs attention" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Needs Attention
            </h2>
            <p className="text-xs text-muted-foreground">
              Prioritized triage queue: overdue blocked, overdue, blocked, urgent, and due today.
            </p>
          </div>
        </div>
        <Card className="p-5 text-center border-dashed">
          <p className="text-sm font-medium text-foreground">
            No overdue, blocked, urgent, or due-today jobs in this view.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            All remaining items are scheduled for upcoming dates or already completed.
          </p>
        </Card>
      </section>
    );
  }

  return (
    <section aria-label="Needs attention" className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Needs Attention
            </h2>
            <Badge variant="muted" className="font-mono text-[11px]">
              {items.length}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Ordered by intervention urgency: overdue blocked → overdue → blocked → urgent → due today.
          </p>
        </div>

        <Tabs
          value={activeTier}
          onValueChange={(value) => {
            setTier(value as TierFilter);
            setExpanded(false);
          }}
          className="w-full sm:w-auto overflow-x-auto pb-0.5"
        >
          <TabsList className="w-max">
            <TabsTrigger value="all">All ({items.length})</TabsTrigger>
            <TabsTrigger value="overdue" disabled={counts.overdue === 0}>
              Overdue ({counts.overdue})
            </TabsTrigger>
            <TabsTrigger value="blocked" disabled={counts.blocked === 0}>
              Blocked ({counts.blocked})
            </TabsTrigger>
            <TabsTrigger value="urgent" disabled={counts.urgent === 0}>
              Urgent ({counts.urgent})
            </TabsTrigger>
            <TabsTrigger value="due_today" disabled={counts.dueToday === 0}>
              Today ({counts.dueToday})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Card className="overflow-hidden divide-y divide-border">
        {visibleItems.map((item) => {
          const accent = getTierAccent(item.attentionCategory);
          return (
            <div
              key={item.id}
              onClick={() => onSelectItem(item)}
              className="group relative flex w-full flex-col gap-2.5 px-4 py-3.5 text-left transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4 cursor-pointer"
            >
              {/* Left severity strip */}
              <span
                className={cn(
                  "absolute inset-y-0 left-0 w-1",
                  accent.bar,
                )}
                aria-hidden="true"
              />

              <div className="min-w-0 flex-1 pl-1.5 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
                    {item.id}
                  </span>
                  {item.attentionCategory === "overdue_blocked" && (
                    <Badge variant="danger" className="text-[10px] px-1.5 py-0">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      <span>Overdue &amp; Blocked</span>
                    </Badge>
                  )}
                  {item.isOverdue && (
                    <Badge variant="danger" className="text-[10px] px-1.5 py-0 font-mono tabular-nums">
                      {item.daysOverdue}d overdue
                    </Badge>
                  )}
                  {item.isDueToday && !item.isOverdue && (
                    <Badge variant="info" className="text-[10px] px-1.5 py-0">
                      <Clock className="h-2.5 w-2.5" />
                      <span>Due today</span>
                    </Badge>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectItem(item);
                    }}
                    className="text-left text-sm font-medium text-foreground group-hover:underline hover:underline decoration-border underline-offset-2 leading-snug focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs cursor-pointer"
                  >
                    {item.title}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground/80">
                    {item.client}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.brand}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.type}</span>
                </div>
              </div>

              {/* Right metadata cluster */}
              <div className="flex flex-wrap items-center justify-between gap-3 pl-1.5 sm:pl-0 sm:justify-end shrink-0">
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.status} />
                  <PriorityBadge priority={item.priority} />
                </div>

                <div className="flex items-center gap-3">
                  <OwnerAvatars owners={item.resolvedOwners} />
                  <span
                    className={cn(
                      "min-w-[54px] text-right font-mono text-xs tabular-nums",
                      item.isOverdue
                        ? "font-semibold text-red-600 dark:text-red-400"
                        : item.isDueToday
                          ? "font-medium text-blue-600 dark:text-blue-400"
                          : "text-muted-foreground",
                    )}
                  >
                    {formatDisplayDate(item.due)}
                  </span>
                  <ChevronRight className="hidden sm:block h-4 w-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </div>
              </div>
            </div>
          );
        })}
      </Card>

      {hasMore && (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Show top {DEFAULT_VISIBLE_COUNT} items</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>
                  Show all {filteredItems.length} attention items (
                  {filteredItems.length - DEFAULT_VISIBLE_COUNT} more)
                </span>
              </>
            )}
          </Button>
        </div>
      )}
    </section>
  );
}
