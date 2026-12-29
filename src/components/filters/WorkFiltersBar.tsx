import { useEffect, useState } from "react";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  countActiveFilters,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/lib/work-metrics";
import type {
  DueFilterValue,
  Person,
  WorkFilters,
  WorkPriority,
  WorkStatus,
} from "@/types/work";

interface WorkFiltersBarProps {
  filters: WorkFilters;
  onChange: (updater: (prev: WorkFilters) => WorkFilters) => void;
  onClearAll: () => void;
  clientNames: string[];
  people: Person[];
}

const STATUS_OPTIONS: WorkStatus[] = [
  "blocked",
  "client_review",
  "in_progress",
  "todo",
  "done",
];

const PRIORITY_OPTIONS: WorkPriority[] = ["urgent", "high", "normal", "low"];

const DUE_LABELS: Record<DueFilterValue, string> = {
  all: "All due dates",
  overdue: "Overdue only",
  today: "Due today",
  upcoming: "Upcoming",
};

export function WorkFiltersBar({
  filters,
  onChange,
  onClearAll,
  clientNames,
  people,
}: WorkFiltersBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeCount = countActiveFilters(filters);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileOpen(false);
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  const filterSelects = (
    <>
      <Select
        value={filters.client}
        onValueChange={(value) =>
          onChange((prev) => ({ ...prev, client: value }))
        }
      >
        <SelectTrigger aria-label="Filter by client" className="w-full md:w-[155px]">
          <SelectValue placeholder="All clients" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All clients</SelectItem>
          {clientNames.map((client) => (
            <SelectItem key={client} value={client}>
              {client}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.status}
        onValueChange={(value) =>
          onChange((prev) => ({
            ...prev,
            status: value as WorkStatus | "all",
          }))
        }
      >
        <SelectTrigger aria-label="Filter by status" className="w-full md:w-[145px]">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {STATUS_OPTIONS.map((status) => (
            <SelectItem key={status} value={status}>
              {STATUS_LABELS[status]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.priority}
        onValueChange={(value) =>
          onChange((prev) => ({
            ...prev,
            priority: value as WorkPriority | "all",
          }))
        }
      >
        <SelectTrigger aria-label="Filter by priority" className="w-full md:w-[135px]">
          <SelectValue placeholder="All priorities" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All priorities</SelectItem>
          {PRIORITY_OPTIONS.map((priority) => (
            <SelectItem key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.owner}
        onValueChange={(value) =>
          onChange((prev) => ({ ...prev, owner: value }))
        }
      >
        <SelectTrigger aria-label="Filter by owner" className="w-full md:w-[155px]">
          <SelectValue placeholder="All owners" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All owners</SelectItem>
          {people.map((person) => (
            <SelectItem key={person.initials} value={person.initials}>
              {person.initials} — {person.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.dueState}
        onValueChange={(value) =>
          onChange((prev) => ({
            ...prev,
            dueState: value as DueFilterValue,
          }))
        }
      >
        <SelectTrigger aria-label="Filter by due state" className="w-full md:w-[140px]">
          <SelectValue placeholder="All due dates" />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(DUE_LABELS) as DueFilterValue[]).map((key) => (
            <SelectItem key={key} value={key}>
              {DUE_LABELS[key]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {/* Search input */}
        <div className="relative flex-1 min-w-[210px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="work-search"
            name="work-search"
            type="search"
            value={filters.search}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, search: e.target.value }))
            }
            placeholder="Search job ID, title, client, brand, or owner..."
            aria-label="Search work items"
            className="pl-9 pr-8 [&::-webkit-search-cancel-button]:appearance-none"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange((prev) => ({ ...prev, search: "" }))}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Desktop inline filters */}
        <div className="hidden md:flex md:flex-wrap md:items-center md:gap-2">
          {filterSelects}
          <Button
            type="button"
            variant={filters.hideDone ? "secondary" : "outline"}
            size="default"
            onClick={() =>
              onChange((prev) => ({ ...prev, hideDone: !prev.hideDone }))
            }
            aria-pressed={filters.hideDone}
            className={cn(
              "text-xs font-medium",
              filters.hideDone && "border-foreground/30",
            )}
          >
            Hide done
          </Button>
          {activeCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear</span>
            </Button>
          )}
        </div>

        {/* Mobile filter sheet trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button type="button" variant="outline" className="gap-2">
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters</span>
                {activeCount > 0 && (
                  <Badge variant="default" className="px-1.5 py-0 text-[10px]">
                    {activeCount}
                  </Badge>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Filter Work</SheetTitle>
                <SheetDescription>
                  Narrow jobs by client, status, priority, owner, or due state.
                </SheetDescription>
              </SheetHeader>
              <div className="mt-4 space-y-3">
                {filterSelects}
                <Button
                  type="button"
                  variant={filters.hideDone ? "secondary" : "outline"}
                  className="w-full justify-between"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, hideDone: !prev.hideDone }))
                  }
                  aria-pressed={filters.hideDone}
                >
                  <span>Hide completed jobs</span>
                  <span className="font-mono text-xs">
                    {filters.hideDone ? "ON" : "OFF"}
                  </span>
                </Button>
              </div>
              <div className="mt-5 flex items-center gap-2">
                {activeCount > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      onClearAll();
                      setMobileOpen(false);
                    }}
                  >
                    Clear all
                  </Button>
                )}
                <Button
                  type="button"
                  className="flex-1"
                  onClick={() => setMobileOpen(false)}
                >
                  Done
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Active filter chips */}
      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-muted-foreground mr-1">
            Active filters:
          </span>
          {filters.search.trim() && (
            <FilterChip
              label={`Search: "${filters.search.trim()}"`}
              onRemove={() => onChange((prev) => ({ ...prev, search: "" }))}
            />
          )}
          {filters.client !== "all" && (
            <FilterChip
              label={`Client: ${filters.client}`}
              onRemove={() => onChange((prev) => ({ ...prev, client: "all" }))}
            />
          )}
          {filters.status !== "all" && (
            <FilterChip
              label={`Status: ${STATUS_LABELS[filters.status]}`}
              onRemove={() => onChange((prev) => ({ ...prev, status: "all" }))}
            />
          )}
          {filters.priority !== "all" && (
            <FilterChip
              label={`Priority: ${PRIORITY_LABELS[filters.priority]}`}
              onRemove={() =>
                onChange((prev) => ({ ...prev, priority: "all" }))
              }
            />
          )}
          {filters.owner !== "all" && (
            <FilterChip
              label={`Owner: ${
                people.find((p) => p.initials === filters.owner)?.name ??
                filters.owner
              }`}
              onRemove={() => onChange((prev) => ({ ...prev, owner: "all" }))}
            />
          )}
          {filters.dueState !== "all" && (
            <FilterChip
              label={`Due: ${DUE_LABELS[filters.dueState]}`}
              onRemove={() =>
                onChange((prev) => ({ ...prev, dueState: "all" }))
              }
            />
          )}
          {filters.hideDone && (
            <FilterChip
              label="Hiding done"
              onRemove={() =>
                onChange((prev) => ({ ...prev, hideDone: false }))
              }
            />
          )}
          <button
            type="button"
            onClick={onClearAll}
            className="ml-1 text-[11px] font-medium text-muted-foreground underline underline-offset-2 hover:text-foreground cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <Badge
      variant="secondary"
      className="gap-1 pr-1 font-normal text-foreground"
    >
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="rounded-sm p-0.5 text-muted-foreground hover:bg-background/60 hover:text-foreground cursor-pointer"
      >
        <X className="h-3 w-3" />
      </button>
    </Badge>
  );
}
