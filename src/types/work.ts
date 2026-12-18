export type WorkStatus =
  | "todo"
  | "in_progress"
  | "client_review"
  | "blocked"
  | "done";

export type WorkPriority = "low" | "normal" | "high" | "urgent";

export interface WorkItem {
  id: string;
  title: string;
  client: string;
  brand: string;
  type: string;
  status: WorkStatus;
  priority: WorkPriority;
  owners: string[];
  due: string; // YYYY-MM-DD
}

export interface WorkItemsPayload {
  today: string; // YYYY-MM-DD
  items: WorkItem[];
}

export interface Person {
  initials: string;
  name: string;
  role: string;
}

export interface ClientGroup {
  name: string;
  brands: string[];
}

export interface PeopleAndClientsPayload {
  people: Person[];
  clients: ClientGroup[];
}

export type DemoStateMode = "normal" | "empty" | "overloaded";

export type DueFilterValue = "all" | "overdue" | "today" | "upcoming";

export type AttentionCategory =
  | "overdue_blocked"
  | "overdue"
  | "blocked"
  | "urgent"
  | "due_today";

export interface EnrichedWorkItem extends WorkItem {
  isDone: boolean;
  isOverdue: boolean;
  isBlocked: boolean;
  isDueToday: boolean;
  isUrgent: boolean;
  daysOverdue: number; // > 0 when overdue, 0 otherwise
  daysUntilDue: number; // negative when overdue, 0 when today, positive when future
  attentionCategory: AttentionCategory | null;
  attentionRank: number;
  resolvedOwners: ResolvedOwner[];
}

export interface ResolvedOwner {
  initials: string;
  name: string;
  role: string;
  isKnown: boolean;
}

export interface AttentionMetrics {
  total: number;
  active: number;
  done: number;
  overdue: number;
  blocked: number;
  dueToday: number;
  urgent: number;
}

export interface WorkFilters {
  search: string;
  client: string; // "all" or client name
  status: WorkStatus | "all";
  priority: WorkPriority | "all";
  owner: string; // "all" or owner initials
  dueState: DueFilterValue;
  hideDone: boolean;
}
