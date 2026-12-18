import { ArrowDown, ArrowUp, Flame, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { PRIORITY_LABELS } from "@/lib/work-metrics";
import type { WorkPriority } from "@/types/work";

interface PriorityBadgeProps {
  priority: WorkPriority;
  muted?: boolean;
  className?: string;
}

export function PriorityBadge({
  priority,
  muted = false,
  className,
}: PriorityBadgeProps) {
  if (muted) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 text-xs text-muted-foreground/75",
          className,
        )}
      >
        {PRIORITY_LABELS[priority]}
      </span>
    );
  }

  switch (priority) {
    case "urgent":
      return (
        <Badge variant="danger" className={cn("font-semibold", className)}>
          <Flame className="h-3 w-3 shrink-0" />
          <span>{PRIORITY_LABELS.urgent}</span>
        </Badge>
      );
    case "high":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1 text-xs font-medium text-foreground",
            className,
          )}
        >
          <ArrowUp className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          <span>{PRIORITY_LABELS.high}</span>
        </span>
      );
    case "low":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1 text-xs text-muted-foreground",
            className,
          )}
        >
          <ArrowDown className="h-3.5 w-3.5 text-muted-foreground/70" />
          <span>{PRIORITY_LABELS.low}</span>
        </span>
      );
    case "normal":
    default:
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1 text-xs text-muted-foreground",
            className,
          )}
        >
          <Minus className="h-3 w-3 text-muted-foreground/70" />
          <span>{PRIORITY_LABELS.normal}</span>
        </span>
      );
  }
}
