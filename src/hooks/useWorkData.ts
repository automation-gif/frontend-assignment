import { useCallback, useEffect, useMemo, useState } from "react";
import { buildDemoDataset } from "@/lib/demo-datasets";
import { enrichWorkItem } from "@/lib/work-metrics";
import type {
  ClientGroup,
  DemoStateMode,
  EnrichedWorkItem,
  PeopleAndClientsPayload,
  Person,
  WorkItem,
  WorkItemsPayload,
} from "@/types/work";

export interface UseWorkDataResult {
  today: string;
  items: EnrichedWorkItem[];
  rawItemCount: number;
  people: Person[];
  peopleMap: Map<string, Person>;
  clients: ClientGroup[];
  clientNames: string[];
  isLoading: boolean;
  error: string | null;
  demoMode: DemoStateMode;
  setDemoMode: (mode: DemoStateMode) => void;
  retry: () => void;
}

export function useWorkData(): UseWorkDataResult {
  const [workPayload, setWorkPayload] = useState<WorkItemsPayload | null>(null);
  const [directoryPayload, setDirectoryPayload] =
    useState<PeopleAndClientsPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState<DemoStateMode>("normal");
  const [reloadNonce, setReloadNonce] = useState(0);

  const retry = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const baseUrl = import.meta.env.BASE_URL || "/";
        const [workRes, directoryRes] = await Promise.all([
          fetch(`${baseUrl}data/work-items.json`, { signal: controller.signal }),
          fetch(`${baseUrl}data/people-and-clients.json`, {
            signal: controller.signal,
          }),
        ]);

        if (!workRes.ok) {
          throw new Error(`Failed to load work items (${workRes.status})`);
        }
        if (!directoryRes.ok) {
          throw new Error(
            `Failed to load people & clients (${directoryRes.status})`,
          );
        }

        const [workJson, directoryJson] = (await Promise.all([
          workRes.json(),
          directoryRes.json(),
        ])) as [WorkItemsPayload, PeopleAndClientsPayload];

        if (!active) return;

        if (!workJson?.today || !Array.isArray(workJson?.items)) {
          throw new Error("Invalid work-items.json structure");
        }

        setWorkPayload(workJson);
        setDirectoryPayload(directoryJson);
      } catch (err) {
        if (!active || controller.signal.aborted) return;
        const message =
          err instanceof Error ? err.message : "Unable to load workspace data.";
        setError(message);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadNonce]);

  const people = useMemo(
    () => directoryPayload?.people ?? [],
    [directoryPayload],
  );

  const peopleMap = useMemo(() => {
    const map = new Map<string, Person>();
    for (const person of people) {
      map.set(person.initials, person);
    }
    return map;
  }, [people]);

  const today = workPayload?.today ?? "2026-11-20";

  const activeRawItems: WorkItem[] = useMemo(() => {
    if (!workPayload?.items) return [];
    return buildDemoDataset(workPayload.items, demoMode);
  }, [workPayload, demoMode]);

  const items = useMemo(() => {
    return activeRawItems.map((item) => enrichWorkItem(item, today, peopleMap));
  }, [activeRawItems, today, peopleMap]);

  const clients: ClientGroup[] = useMemo(() => {
    if (directoryPayload?.clients?.length) {
      return directoryPayload.clients;
    }
    const seen = new Map<string, Set<string>>();
    for (const item of workPayload?.items ?? []) {
      if (!seen.has(item.client)) seen.set(item.client, new Set());
      seen.get(item.client)!.add(item.brand);
    }
    return Array.from(seen.entries()).map(([name, brands]) => ({
      name,
      brands: Array.from(brands),
    }));
  }, [directoryPayload, workPayload]);

  const clientNames = useMemo(() => clients.map((c) => c.name), [clients]);

  return {
    today,
    items,
    rawItemCount: activeRawItems.length,
    people,
    peopleMap,
    clients,
    clientNames,
    isLoading,
    error,
    demoMode,
    setDemoMode,
    retry,
  };
}
