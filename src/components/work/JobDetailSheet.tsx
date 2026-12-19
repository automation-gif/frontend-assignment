import {
  AlertTriangle,
  Building2,
  Calendar,
  Clock,
  Copy,
  Filter,
  Tag,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { PriorityBadge } from "@/components/shared/PriorityBadge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatFullDate } from "@/lib/work-metrics";
import type { EnrichedWorkItem } from "@/types/work";

interface JobDetailSheetProps {
  item: EnrichedWorkItem | null;
  today: string;
  onClose: () => void;
  onFilterClient: (client: string) => void;
  onFilterOwner: (initials: string) => void;
}

export function JobDetailSheet({
  item,
  today,
  onClose,
  onFilterClient,
  onFilterOwner,
}: JobDetailSheetProps) {
  const handleCopyId = async () => {
    if (!item) return;
    try {
      await navigator.clipboard.writeText(item.id);
      toast.success(`Copied ${item.id} to clipboard`);
    } catch {
      toast.info(`Job ID: ${item.id}`);
    }
  };

  return (
    <Sheet open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="overflow-y-auto">
        {item && (
          <div className="space-y-5">
            <SheetHeader className="pr-6">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-medium text-muted-foreground">
                  {item.id}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyId}
                  className="h-6 px-1.5 text-[11px] text-muted-foreground"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </Button>
              </div>
              <SheetTitle className="text-lg leading-snug pt-1">
                {item.title}
              </SheetTitle>
              <SheetDescription>
                {item.client} · {item.brand}
              </SheetDescription>
            </SheetHeader>

            {/* Factual attention notice (no invented reasons) */}
            {(item.isOverdue || item.isBlocked || item.isDueToday) && (
              <div
                className={`rounded-md border p-3 text-xs space-y-1 ${
                  item.isOverdue
                    ? "border-red-200 bg-red-50/80 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
                    : item.isBlocked
                      ? "border-amber-200 bg-amber-50/80 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
                      : "border-blue-200 bg-blue-50/80 text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200"
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {item.isOverdue || item.isBlocked ? (
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>
                    {item.isOverdue && item.isBlocked
                      ? `Overdue by ${item.daysOverdue} ${
                          item.daysOverdue === 1 ? "day" : "days"
                        } and marked Blocked`
                      : item.isOverdue
                        ? `Overdue by ${item.daysOverdue} ${
                            item.daysOverdue === 1 ? "day" : "days"
                          }`
                        : item.isBlocked
                          ? "Marked Blocked — requires intervention"
                          : "Due today"}
                  </span>
                </div>
                <p className="opacity-85">
                  Calculated relative to assignment date {formatFullDate(today)}.
                </p>
              </div>
            )}

            {/* Status & Priority */}
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/30 p-3.5">
              <div className="space-y-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Status
                </span>
                <div>
                  <StatusBadge status={item.status} />
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Priority
                </span>
                <div>
                  <PriorityBadge priority={item.priority} />
                </div>
              </div>
            </div>

            <Separator />

            {/* Core metadata */}
            <dl className="space-y-3 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Building2 className="h-4 w-4 shrink-0" />
                  <span>Client &amp; Brand</span>
                </dt>
                <dd className="text-right font-medium text-foreground">
                  <div>{item.client}</div>
                  <div className="text-xs font-normal text-muted-foreground">
                    {item.brand}
                  </div>
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Tag className="h-4 w-4 shrink-0" />
                  <span>Deliverable Type</span>
                </dt>
                <dd>
                  <Badge variant="outline">{item.type}</Badge>
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4 shrink-0" />
                  <span>Due Date</span>
                </dt>
                <dd className="text-right">
                  <div className="font-mono text-xs font-medium text-foreground">
                    {formatFullDate(item.due)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {item.isDone
                      ? "Completed"
                      : item.isOverdue
                        ? `${item.daysOverdue} ${
                            item.daysOverdue === 1 ? "day" : "days"
                          } past due`
                        : item.isDueToday
                          ? "Due today"
                          : `In ${item.daysUntilDue} ${
                              item.daysUntilDue === 1 ? "day" : "days"
                            }`}
                  </div>
                </dd>
              </div>
            </dl>

            <Separator />

            {/* Resolved Owners */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <User className="h-3.5 w-3.5" />
                <span>Assigned Owners ({item.resolvedOwners.length})</span>
              </div>
              {item.resolvedOwners.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No owners assigned.
                </p>
              ) : (
                <div className="space-y-2">
                  {item.resolvedOwners.map((owner) => (
                    <div
                      key={owner.initials}
                      className="flex items-center justify-between gap-2 rounded-md border border-border bg-card p-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-muted font-mono text-xs font-medium text-foreground">
                          {owner.initials}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-foreground truncate">
                            {owner.name}
                          </div>
                          <div className="text-xs text-muted-foreground truncate">
                            {owner.role}
                          </div>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          onFilterOwner(owner.initials);
                          onClose();
                        }}
                        className="shrink-0 text-xs"
                      >
                        <Filter className="h-3 w-3" />
                        <span>Filter</span>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Separator />

            {/* Quick action */}
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => {
                  onFilterClient(item.client);
                  onClose();
                }}
              >
                <Filter className="h-3.5 w-3.5" />
                <span>Show all {item.client} jobs</span>
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
