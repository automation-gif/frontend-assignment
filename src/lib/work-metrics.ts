import { differenceInCalendarDays, format, parseISO } from "date-fns";
import type {
  AttentionCategory,
  AttentionMetrics,
  EnrichedWorkItem,
  Person,
  ResolvedOwner,
  WorkFilters,
  WorkItem,
  WorkPriority,
  WorkStatus,
} from "@/types/work";

export const STATUS_LABELS: Record<WorkStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

export const PRIORITY_LABELS: Record<WorkPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

export const PRIORITY_WEIGHT: Record<WorkPriority, number> = {
  low: 0,
  normal: 1,
  high: 2,
  urgent: 3,
};

export const STATUS_WEIGHT: Record<WorkStatus, number> = {
  blocked: 4,
  client_review: 3,
  in_progress: 2,
  todo: 1,
  done: 0,
};

export const ATTENTION_CATEGORY_LABELS: Record<AttentionCategory, string> = {
  overdue_blocked: "Overdue & Blocked",
  overdue: "Overdue",
  blocked: "Blocked",
  urgent: "Urgent",
  due_today: "Due Today",
};

export function formatDisplayDate(isoDate: string, pattern = "MMM d"): string {
  try {
    return format(parseISO(isoDate), pattern);
  } catch {
    return isoDate;
  }
}

export function formatFullDate(isoDate: string): string {
  return formatDisplayDate(isoDate, "EEEE, MMM d, yyyy");
}

export function resolveOwner(
  initials: string,
  peopleMap: Map<string, Person>,
): ResolvedOwner {
  const person = peopleMap.get(initials);
  if (person) {
    return {
      initials: person.initials,
      name: person.name,
      role: person.role,
      isKnown: true,
    };
  }
  return {
    initials,
    name: `Unknown (${initials})`,
    role: "Unassigned profile",
    isKnown: false,
  };
}

export function enrichWorkItem(
  item: WorkItem,
  todayIso: string,
  peopleMap: Map<string, Person>,
): EnrichedWorkItem {
  const isDone = item.status === "done";
  const isBlocked = item.status === "blocked";
  const isOverdue = !isDone && item.due < todayIso;
  const isDueToday = !isDone && item.due === todayIso;
  const isUrgent = !isDone && item.priority === "urgent";

  const todayDate = parseISO(todayIso);
  const dueDate = parseISO(item.due);
  const rawDiffDays = differenceInCalendarDays(dueDate, todayDate);
  const diffDays = Number.isNaN(rawDiffDays) ? 0 : rawDiffDays;
  const daysOverdue = isOverdue ? Math.max(1, -diffDays) : 0;

  let attentionCategory: AttentionCategory | null = null;
  let attentionRank = 99;

  if (isOverdue && isBlocked) {
    attentionCategory = "overdue_blocked";
    attentionRank = 1;
  } else if (isOverdue) {
    attentionCategory = "overdue";
    attentionRank = 2;
  } else if (isBlocked) {
    attentionCategory = "blocked";
    attentionRank = 3;
  } else if (isUrgent) {
    attentionCategory = "urgent";
    attentionRank = 4;
  } else if (isDueToday) {
    attentionCategory = "due_today";
    attentionRank = 5;
  }

  const safeOwners = Array.isArray(item.owners) ? item.owners : [];

  return {
    ...item,
    owners: safeOwners,
    isDone,
    isOverdue,
    isBlocked,
    isDueToday,
    isUrgent,
    daysOverdue,
    daysUntilDue: diffDays,
    attentionCategory,
    attentionRank,
    resolvedOwners: safeOwners.map((initials) => resolveOwner(initials, peopleMap)),
  };
}

export function computeAttentionMetrics(items: EnrichedWorkItem[]): AttentionMetrics {
  let done = 0;
  let overdue = 0;
  let blocked = 0;
  let dueToday = 0;
  let urgent = 0;

  for (const item of items) {
    if (item.isDone) done += 1;
    if (item.isOverdue) overdue += 1;
    if (item.isBlocked) blocked += 1;
    if (item.isDueToday) dueToday += 1;
    if (item.isUrgent) urgent += 1;
  }

  return {
    total: items.length,
    active: items.length - done,
    done,
    overdue,
    blocked,
    dueToday,
    urgent,
  };
}

/**
 * Deterministic comparator placing the most urgent jobs first:
 * 1. Attention tier (overdue blocked -> overdue -> blocked -> urgent -> due today -> other -> done)
 * 2. Priority weight (urgent -> high -> normal -> low)
 * 3. Earliest due date
 * 4. Job ID
 */
export function compareByUrgency(a: EnrichedWorkItem, b: EnrichedWorkItem): number {
  const rankA = a.isDone ? 100 : a.attentionRank;
  const rankB = b.isDone ? 100 : b.attentionRank;
  if (rankA !== rankB) {
    return rankA - rankB;
  }

  const priorityDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
  if (priorityDiff !== 0) return priorityDiff;

  if (a.due !== b.due) {
    return a.due < b.due ? -1 : 1;
  }
  return a.id.localeCompare(b.id);
}

/**
 * Returns deduplicated jobs requiring immediate attention, ordered strictly:
 * 1. Overdue blocked jobs
 * 2. Other overdue jobs
 * 3. Blocked jobs
 * 4. Urgent unfinished jobs
 * 5. Other jobs due today
 */
export function getNeedsAttentionItems(items: EnrichedWorkItem[]): EnrichedWorkItem[] {
  return items
    .filter((item) => item.attentionCategory !== null)
    .sort(compareByUrgency);
}

export function applyWorkFilters(
  items: EnrichedWorkItem[],
  filters: WorkFilters,
): EnrichedWorkItem[] {
  const query = filters.search.trim().toLowerCase();

  return items.filter((item) => {
    if (filters.hideDone && item.isDone) return false;
    if (filters.client !== "all" && item.client !== filters.client) return false;
    if (filters.status !== "all" && item.status !== filters.status) return false;
    if (filters.priority !== "all" && item.priority !== filters.priority) return false;
    if (filters.owner !== "all" && !item.owners.includes(filters.owner)) return false;

    if (filters.dueState === "overdue" && !item.isOverdue) return false;
    if (filters.dueState === "today" && !item.isDueToday) return false;
    if (
      filters.dueState === "upcoming" &&
      (item.isDone || item.daysUntilDue <= 0)
    ) {
      return false;
    }

    if (query.length > 0) {
      const ownerMatches = item.resolvedOwners.some(
        (owner) =>
          owner.initials.toLowerCase().includes(query) ||
          owner.name.toLowerCase().includes(query),
      );
      const haystack = [
        item.id,
        item.title,
        item.client,
        item.brand,
        item.type,
        STATUS_LABELS[item.status],
        PRIORITY_LABELS[item.priority],
      ]
        .join(" ")
        .toLowerCase();

      if (!haystack.includes(query) && !ownerMatches) return false;
    }

    return true;
  });
}

export const DEFAULT_FILTERS: WorkFilters = {
  search: "",
  client: "all",
  status: "all",
  priority: "all",
  owner: "all",
  dueState: "all",
  hideDone: false,
};

export function countActiveFilters(filters: WorkFilters): number {
  let count = 0;
  if (filters.search.trim()) count += 1;
  if (filters.client !== "all") count += 1;
  if (filters.status !== "all") count += 1;
  if (filters.priority !== "all") count += 1;
  if (filters.owner !== "all") count += 1;
  if (filters.dueState !== "all") count += 1;
  if (filters.hideDone) count += 1;
  return count;
}
