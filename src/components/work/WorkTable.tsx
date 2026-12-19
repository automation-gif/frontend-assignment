import { useEffect, useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type SortingState,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { OwnerAvatars } from "@/components/shared/OwnerAvatars";
import { PriorityBadge } from "@/components/shared/PriorityBadge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "@/lib/utils";
import {
  compareByUrgency,
  formatDisplayDate,
  PRIORITY_WEIGHT,
  STATUS_WEIGHT,
} from "@/lib/work-metrics";
import type { EnrichedWorkItem } from "@/types/work";

interface WorkTableProps {
  items: EnrichedWorkItem[];
  onSelectItem: (item: EnrichedWorkItem) => void;
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  pageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;
}

export function WorkTable({
  items,
  onSelectItem,
  sorting: controlledSorting,
  onSortingChange: controlledOnSortingChange,
  pageSize: controlledPageSize,
  onPageSizeChange: controlledOnPageSizeChange,
}: WorkTableProps) {
  const [internalSorting, setInternalSorting] = useState<SortingState>([
    { id: "attentionRank", desc: false },
  ]);
  const [internalPageSize, setInternalPageSize] = useState(25);
  const [pageIndex, setPageIndex] = useState(0);

  const sorting = controlledSorting ?? internalSorting;
  const setSorting = controlledOnSortingChange ?? setInternalSorting;
  const pageSize = controlledPageSize ?? internalPageSize;

  // Reset to page 0 whenever the filtered/sorted dataset shrinks past the current page
  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(items.length / pageSize) - 1);
    if (pageIndex > maxPage) {
      setPageIndex(0);
    }
  }, [items.length, pageSize, pageIndex]);

  const columns = useMemo<ColumnDef<EnrichedWorkItem>[]>(
    () => [
      {
        id: "attentionRank",
        accessorFn: (row) => row.attentionRank,
        sortingFn: (rowA, rowB) =>
          compareByUrgency(rowA.original, rowB.original),
        header: () => null,
      },
      {
        accessorKey: "title",
        header: ({ column }) => <SortableHeader column={column} label="Job" />,
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex items-start gap-2.5 min-w-[240px] max-w-[400px]">
              <span
                className={cn(
                  "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                  item.isOverdue
                    ? "bg-red-500"
                    : item.isBlocked
                      ? "bg-amber-500"
                      : item.isDueToday
                        ? "bg-blue-500"
                        : item.isDone
                          ? "bg-emerald-500/50"
                          : "bg-muted-foreground/30",
                )}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {item.id}
                  </span>
                  {item.isOverdue && (
                    <span className="font-mono text-[10px] font-medium text-red-600 dark:text-red-400 tabular-nums">
                      {item.daysOverdue}d late
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectItem(item);
                  }}
                  className={cn(
                    "text-left text-sm font-medium leading-snug line-clamp-2 hover:underline decoration-border underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs cursor-pointer",
                    item.isDone
                      ? "text-muted-foreground line-through"
                      : "text-foreground",
                  )}
                >
                  {item.title}
                </button>
              </div>
            </div>
          );
        },
      },
      {
        id: "clientBrand",
        accessorFn: (row) => `${row.client} — ${row.brand}`,
        header: ({ column }) => (
          <SortableHeader column={column} label="Client / Brand" />
        ),
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="min-w-[140px]">
              <div className="text-sm text-foreground">{item.client}</div>
              <div className="text-xs text-muted-foreground">{item.brand}</div>
            </div>
          );
        },
      },
      {
        accessorKey: "type",
        header: ({ column }) => (
          <SortableHeader column={column} label="Type" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {row.original.type}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: ({ column }) => (
          <SortableHeader column={column} label="Status" />
        ),
        sortingFn: (a, b) =>
          STATUS_WEIGHT[a.original.status] - STATUS_WEIGHT[b.original.status],
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "priority",
        header: ({ column }) => (
          <SortableHeader column={column} label="Priority" />
        ),
        sortingFn: (a, b) =>
          PRIORITY_WEIGHT[a.original.priority] -
          PRIORITY_WEIGHT[b.original.priority],
        cell: ({ row }) => (
          <PriorityBadge
            priority={row.original.priority}
            muted={row.original.isDone}
          />
        ),
      },
      {
        id: "owners",
        accessorFn: (row) => row.owners.join(", "),
        header: ({ column }) => (
          <SortableHeader column={column} label="Owners" />
        ),
        cell: ({ row }) => (
          <OwnerAvatars owners={row.original.resolvedOwners} />
        ),
      },
      {
        accessorKey: "due",
        meta: { align: "right" as const },
        header: ({ column }) => (
          <SortableHeader column={column} label="Due" align="right" />
        ),
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="text-right whitespace-nowrap tabular-nums">
              <div
                className={cn(
                  "font-mono text-xs",
                  item.isOverdue
                    ? "font-semibold text-red-600 dark:text-red-400"
                    : item.isDueToday
                      ? "font-semibold text-blue-600 dark:text-blue-400"
                      : item.isDone
                        ? "text-muted-foreground/70"
                        : "text-foreground",
                )}
              >
                {formatDisplayDate(item.due)}
              </div>
              {item.isOverdue && (
                <div className="text-[10px] text-red-600/85 dark:text-red-400/85">
                  {item.daysOverdue}d overdue
                </div>
              )}
              {item.isDueToday && !item.isOverdue && (
                <div className="text-[10px] font-medium text-blue-600 dark:text-blue-400">
                  Today
                </div>
              )}
            </div>
          );
        },
      },
    ],
    [onSelectItem],
  );

  const table = useReactTable({
    data: items,
    columns,
    getRowId: (row) => row.id,
    state: {
      sorting,
      pagination: { pageIndex, pageSize },
      columnVisibility: { attentionRank: false },
    },
    onSortingChange: (updater) => {
      setSorting(updater);
      setPageIndex(0);
    },
    onPaginationChange: (updater) => {
      const next =
        typeof updater === "function"
          ? updater({ pageIndex, pageSize })
          : updater;
      setPageIndex(next.pageIndex);
      if (next.pageSize !== pageSize) {
        if (controlledOnPageSizeChange) {
          controlledOnPageSizeChange(next.pageSize);
        } else {
          setInternalPageSize(next.pageSize);
        }
      }
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const rows = table.getRowModel().rows;
  const totalCount = items.length;
  const startRow = totalCount === 0 ? 0 : pageIndex * pageSize + 1;
  const endRow = Math.min(totalCount, (pageIndex + 1) * pageSize);

  const activeMobileSort = sorting[0]?.id ?? "attentionRank";
  const activeMobileDesc = sorting[0]?.desc ?? false;

  const handleMobileSortChange = (value: string) => {
    setPageIndex(0);
    if (value === "attentionRank") {
      setSorting([{ id: "attentionRank", desc: false }]);
      return;
    }
    const [colId, dir] = value.split(":");
    setSorting([{ id: colId, desc: dir === "desc" }]);
  };

  const mobileSortValue =
    activeMobileSort === "attentionRank"
      ? "attentionRank"
      : `${activeMobileSort}:${activeMobileDesc ? "desc" : "asc"}`;

  return (
    <div className="space-y-3">
      {/* Mobile sort bar */}
      <div className="flex items-center justify-between gap-2 md:hidden">
        <span className="text-xs text-muted-foreground">
          {totalCount} {totalCount === 1 ? "job" : "jobs"}
        </span>
        <Select value={mobileSortValue} onValueChange={handleMobileSortChange}>
          <SelectTrigger aria-label="Sort jobs" className="w-[190px] h-8 text-xs">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="attentionRank">Sort: Urgency order</SelectItem>
            <SelectItem value="due:asc">Due: Earliest first</SelectItem>
            <SelectItem value="due:desc">Due: Latest first</SelectItem>
            <SelectItem value="priority:desc">Priority: Highest first</SelectItem>
            <SelectItem value="status:desc">Status: Blocked first</SelectItem>
            <SelectItem value="clientBrand:asc">Client: A → Z</SelectItem>
            <SelectItem value="title:asc">Title: A → Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Desktop & Tablet Table */}
      <Card className="hidden md:block overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/40">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => {
                  const alignRight =
                    (header.column.columnDef.meta as { align?: string } | undefined)
                      ?.align === "right";
                  return (
                    <TableHead
                      key={header.id}
                      className={alignRight ? "text-right" : undefined}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const item = row.original;
              return (
                <TableRow
                  key={row.id}
                  onClick={() => onSelectItem(item)}
                  className={cn(
                    "cursor-pointer",
                    item.isOverdue && "bg-red-500/[0.03] dark:bg-red-500/[0.05]",
                    !item.isOverdue &&
                      item.isBlocked &&
                      "bg-amber-500/[0.03] dark:bg-amber-500/[0.05]",
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      {/* Mobile Cards */}
      <div className="space-y-2.5 md:hidden">
        {rows.map((row) => {
          const item = row.original;
          return (
            <Card
              key={row.id}
              onClick={() => onSelectItem(item)}
              className={cn(
                "p-3.5 space-y-2.5 transition-colors hover:border-foreground/25 cursor-pointer",
                item.isOverdue &&
                  "border-l-4 border-l-red-500 dark:border-l-red-400",
                !item.isOverdue &&
                  item.isBlocked &&
                  "border-l-4 border-l-amber-500 dark:border-l-amber-400",
                !item.isOverdue &&
                  !item.isBlocked &&
                  item.isDueToday &&
                  "border-l-4 border-l-blue-500 dark:border-l-blue-400",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {item.id}
                  </span>
                  {item.isOverdue && (
                    <Badge variant="danger" className="text-[10px] px-1.5 py-0 font-mono tabular-nums">
                      {item.daysOverdue}d overdue
                    </Badge>
                  )}
                  {item.isDueToday && !item.isOverdue && (
                    <Badge variant="info" className="text-[10px] px-1.5 py-0">
                      Due today
                    </Badge>
                  )}
                </div>
                <span
                  className={cn(
                    "font-mono text-xs shrink-0 tabular-nums",
                    item.isOverdue
                      ? "font-semibold text-red-600 dark:text-red-400"
                      : item.isDueToday
                        ? "font-semibold text-blue-600 dark:text-blue-400"
                        : "text-muted-foreground",
                  )}
                >
                  {formatDisplayDate(item.due)}
                </span>
              </div>

              <div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectItem(item);
                  }}
                  className={cn(
                    "text-left text-sm font-medium leading-snug hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs cursor-pointer",
                    item.isDone && "text-muted-foreground line-through",
                  )}
                >
                  {item.title}
                </button>
                <div className="mt-1 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground/80">
                    {item.client}
                  </span>{" "}
                  · {item.brand} · {item.type}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border/60">
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.status} />
                  <PriorityBadge priority={item.priority} muted={item.isDone} />
                </div>
                <OwnerAvatars owners={item.resolvedOwners} />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Pagination & Summary Footer */}
      {totalCount > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="tabular-nums">
              Showing <strong className="font-mono text-foreground">{startRow}</strong>
              –<strong className="font-mono text-foreground">{endRow}</strong> of{" "}
              <strong className="font-mono text-foreground">{totalCount}</strong>{" "}
              {totalCount === 1 ? "job" : "jobs"}
            </span>
            {sorting[0]?.id !== "attentionRank" && (
              <button
                type="button"
                onClick={() => {
                  setPageIndex(0);
                  setSorting([{ id: "attentionRank", desc: false }]);
                }}
                className="underline underline-offset-2 hover:text-foreground cursor-pointer"
              >
                Reset sort
              </button>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            <div className="flex items-center gap-1.5">
              <span>Rows</span>
              <Select
                value={String(pageSize)}
                onValueChange={(value) => table.setPageSize(Number(value))}
              >
                <SelectTrigger aria-label="Rows per page" className="h-8 w-[72px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Prev</span>
              </Button>
              <span className="px-2 font-mono text-xs text-foreground tabular-nums">
                {pageIndex + 1} / {Math.max(1, table.getPageCount())}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                aria-label="Next page"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SortableHeader({
  column,
  label,
  align = "left",
}: {
  column: {
    getIsSorted: () => false | "asc" | "desc";
    toggleSorting: (desc?: boolean) => void;
  };
  label: string;
  align?: "left" | "right";
}) {
  const sorted = column.getIsSorted();
  return (
    <button
      type="button"
      onClick={() => column.toggleSorting(sorted === "asc")}
      className={cn(
        "inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors cursor-pointer",
        align === "right" && "w-full justify-start flex-row-reverse",
      )}
    >
      <span>{label}</span>
      {sorted === "asc" ? (
        <ArrowUp className="h-3 w-3 text-foreground" />
      ) : sorted === "desc" ? (
        <ArrowDown className="h-3 w-3 text-foreground" />
      ) : (
        <ArrowUpDown className="h-3 w-3 opacity-45" />
      )}
    </button>
  );
}
