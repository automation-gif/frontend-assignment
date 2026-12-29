import { AlertCircle, FolderOpen, RefreshCw, RotateCcw, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { DemoStateMode } from "@/types/work";

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading workspace">
      <div className="space-y-2 border-b border-border pb-5">
        <div className="h-3 w-32 rounded bg-muted" />
        <div className="h-9 w-48 rounded bg-muted" />
        <div className="h-4 w-80 max-w-full rounded bg-muted" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-4 space-y-3">
            <div className="h-3 w-20 rounded bg-muted" />
            <div className="h-8 w-12 rounded bg-muted" />
            <div className="h-3 w-28 rounded bg-muted" />
          </Card>
        ))}
      </div>
      <Card className="p-4 space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-12 w-full rounded bg-muted/70" />
        ))}
      </Card>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <Card className="p-8 text-center max-w-lg mx-auto my-12 space-y-4">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300">
        <AlertCircle className="h-5 w-5" />
      </div>
      <div className="space-y-1">
        <h2 className="text-base font-semibold text-foreground">
          Unable to load workspace data
        </h2>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
      <Button type="button" onClick={onRetry}>
        <RefreshCw className="h-4 w-4" />
        <span>Retry loading JSON</span>
      </Button>
    </Card>
  );
}

export function EmptyWorkState({
  demoMode,
  hasActiveFilters,
  onClearFilters,
  onRestoreNormalData,
}: {
  demoMode: DemoStateMode;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onRestoreNormalData: () => void;
}) {
  const isEmptyDemo = demoMode === "empty";

  return (
    <Card className="p-10 text-center border-dashed">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
        {isEmptyDemo ? (
          <FolderOpen className="h-5 w-5" />
        ) : (
          <SearchX className="h-5 w-5" />
        )}
      </div>
      <h3 className="mt-4 text-base font-semibold text-foreground">
        {isEmptyDemo ? "No work items in queue" : "No matching jobs found"}
      </h3>
      <p className="mt-1.5 text-sm text-muted-foreground max-w-md mx-auto">
        {isEmptyDemo
          ? "The dashboard is currently in the Empty (0 items) demonstration state. Switch back to Normal (50) or Overloaded (250) to inspect live studio work."
          : "None of the jobs match your current search or filter combination. Clear filters to view the full queue."}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {hasActiveFilters && (
          <Button type="button" variant="outline" onClick={onClearFilters}>
            <RotateCcw className="h-4 w-4" />
            <span>Clear all filters</span>
          </Button>
        )}
        {isEmptyDemo && (
          <Button type="button" onClick={onRestoreNormalData}>
            <span>Load Normal Dataset (50)</span>
          </Button>
        )}
      </div>
    </Card>
  );
}
