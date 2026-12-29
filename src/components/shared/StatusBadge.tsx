import {
  Ban,
  CheckCircle2,
  CircleDashed,
  CircleDot,
  Eye,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS } from "@/lib/work-metrics";
import type { WorkStatus } from "@/types/work";

interface StatusBadgeProps {
  status: WorkStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  switch (status) {
    case "blocked":
      return (
        <Badge variant="warning" className={className}>
          <Ban className="h-3 w-3 shrink-0" />
          <span>{STATUS_LABELS.blocked}</span>
        </Badge>
      );
    case "client_review":
      return (
        <Badge variant="purple" className={className}>
          <Eye className="h-3 w-3 shrink-0" />
          <span>{STATUS_LABELS.client_review}</span>
        </Badge>
      );
    case "in_progress":
      return (
        <Badge variant="info" className={className}>
          <CircleDot className="h-3 w-3 shrink-0" />
          <span>{STATUS_LABELS.in_progress}</span>
        </Badge>
      );
    case "done":
      return (
        <Badge variant="success" className={className}>
          <CheckCircle2 className="h-3 w-3 shrink-0" />
          <span>{STATUS_LABELS.done}</span>
        </Badge>
      );
    case "todo":
    default:
      return (
        <Badge variant="muted" className={className}>
          <CircleDashed className="h-3 w-3 shrink-0" />
          <span>{STATUS_LABELS.todo}</span>
        </Badge>
      );
  }
}
