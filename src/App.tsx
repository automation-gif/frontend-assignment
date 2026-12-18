import { useMemo, useState } from "react";
import { Toaster, toast } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/dashboard/PageHeader";
import {
  AttentionSummary,
  getActiveSummaryCard,
  type SummaryCardKey,
} from "@/components/dashboard/AttentionSummary";
import { NeedsAttentionSection } from "@/components/dashboard/NeedsAttentionSection";
import { WorkFiltersBar } from "@/components/filters/WorkFiltersBar";
import { WorkTable } from "@/components/work/WorkTable";
import { JobDetailSheet } from "@/components/work/JobDetailSheet";
import {
  DashboardSkeleton,
  EmptyWorkState,
  ErrorState,
} from "@/components/shared/StateFeedback";
import { useTheme } from "@/hooks/useTheme";
import { useWorkData } from "@/hooks/useWorkData";
import {
  applyWorkFilters,
  computeAttentionMetrics,
  countActiveFilters,
  DEFAULT_FILTERS,
  formatDisplayDate,
  getNeedsAttentionItems,
} from "@/lib/work-metrics";
import type { DemoStateMode, EnrichedWorkItem, WorkFilters } from "@/types/work";

export function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    today,
    items,
    people,
    clients,
    clientNames,
    isLoading,
    error,
    demoMode,
    setDemoMode,
    retry,
  } = useWorkData();

  const [filters, setFilters] = useState<WorkFilters>(DEFAULT_FILTERS);
  const [selectedItem, setSelectedItem] = useState<EnrichedWorkItem | null>(
    null,
  );

  // Scope items by sidebar client selection so header, summary cards,
  // Needs Attention, and table stay coherent when drilling into a client.
  const clientScopedItems = useMemo(() => {
    if (filters.client === "all") return items;
    return items.filter((item) => item.client === filters.client);
  }, [items, filters.client]);

  const metrics = useMemo(
    () => computeAttentionMetrics(clientScopedItems),
    [clientScopedItems],
  );

  const needsAttentionItems = useMemo(
    () => getNeedsAttentionItems(clientScopedItems),
    [clientScopedItems],
  );

  const filteredItems = useMemo(
    () => applyWorkFilters(items, filters),
    [items, filters],
  );

  const activeSummaryCard = useMemo(
    () => getActiveSummaryCard(filters),
    [filters],
  );

  const activeFilterCount = countActiveFilters(filters);

  const handleSummaryCardClick = (card: SummaryCardKey) => {
    const isAlreadyActive = activeSummaryCard === card;

    if (isAlreadyActive) {
      setFilters((prev) => ({
        ...prev,
        status: "all",
        priority: "all",
        dueState: "all",
        hideDone: false,
      }));
      return;
    }

    setFilters((prev) => {
      const base = {
        ...prev,
        status: "all" as const,
        priority: "all" as const,
        dueState: "all" as const,
        hideDone: false,
      };
      switch (card) {
        case "overdue":
          return { ...base, dueState: "overdue" };
        case "blocked":
          return { ...base, status: "blocked" };
        case "due_today":
          return { ...base, dueState: "today" };
        case "urgent":
          return { ...base, priority: "urgent", hideDone: true };
      }
    });
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    toast.info("Cleared all filters");
  };

  const handleDemoModeChange = (nextMode: DemoStateMode) => {
    setDemoMode(nextMode);
    setSelectedItem(null);
    const labels: Record<DemoStateMode, string> = {
      normal: "Normal dataset active (50 jobs)",
      empty: "Empty demo state active (0 jobs)",
      overloaded: "Overloaded demo state active (250 jobs)",
    };
    toast.success(labels[nextMode]);
  };

  const handleSelectClient = (client: string) => {
    setFilters((prev) => ({ ...prev, client }));
  };

  const handleFilterOwner = (initials: string) => {
    setFilters((prev) => ({ ...prev, owner: initials }));
    const person = people.find((p) => p.initials === initials);
    toast.info(`Filtered by ${person ? person.name : initials}`);
  };

  return (
    <TooltipProvider delayDuration={200}>
      <AppShell
        today={today}
        items={items}
        clients={clients}
        selectedClient={filters.client}
        onSelectClient={handleSelectClient}
        theme={theme}
        onToggleTheme={toggleTheme}
        demoMode={demoMode}
        onDemoModeChange={handleDemoModeChange}
      >
        {isLoading ? (
          <DashboardSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={retry} />
        ) : (
          <div className="space-y-8">
            <PageHeader
              today={today}
              metrics={metrics}
              clientCount={clients.length}
              selectedClient={filters.client}
              onClearClient={() => handleSelectClient("all")}
              theme={theme}
              onToggleTheme={toggleTheme}
              demoMode={demoMode}
              onDemoModeChange={handleDemoModeChange}
            />

            <AttentionSummary
              metrics={metrics}
              activeCard={activeSummaryCard}
              onCardClick={handleSummaryCardClick}
              todayFormatted={formatDisplayDate(today)}
            />

            {demoMode !== "empty" && (
              <NeedsAttentionSection
                items={needsAttentionItems}
                onSelectItem={setSelectedItem}
              />
            )}

            <section aria-label="All work table" className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-foreground">
                    All Jobs
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {filteredItems.length} of {items.length} jobs shown · Click any row for full job details and owner roles.
                  </p>
                </div>
              </div>

              <WorkFiltersBar
                filters={filters}
                onChange={setFilters}
                onClearAll={handleClearFilters}
                clientNames={clientNames}
                people={people}
              />

              {filteredItems.length === 0 ? (
                <EmptyWorkState
                  demoMode={demoMode}
                  hasActiveFilters={activeFilterCount > 0}
                  onClearFilters={handleClearFilters}
                  onRestoreNormalData={() => handleDemoModeChange("normal")}
                />
              ) : (
                <WorkTable
                  items={filteredItems}
                  onSelectItem={setSelectedItem}
                />
              )}
            </section>
          </div>
        )}
      </AppShell>

      <JobDetailSheet
        item={selectedItem}
        today={today}
        onClose={() => setSelectedItem(null)}
        onFilterClient={(client) => {
          handleSelectClient(client);
          toast.info(`Filtered by ${client}`);
        }}
        onFilterOwner={handleFilterOwner}
      />

      <Toaster
        theme={theme}
        position="bottom-right"
        richColors
        closeButton
      />
    </TooltipProvider>
  );
}

export default App;
