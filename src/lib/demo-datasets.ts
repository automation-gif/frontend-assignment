import type { DemoStateMode, WorkItem } from "@/types/work";

/**
 * Generates deterministic datasets for the three required demo states:
 * - normal: original 50 items unmodified
 * - empty: 0 items
 * - overloaded: 250 items (5x original dataset) with unique deterministic IDs
 */
export function buildDemoDataset(
  originalItems: WorkItem[],
  mode: DemoStateMode,
): WorkItem[] {
  if (mode === "empty") {
    return [];
  }

  if (mode === "normal") {
    return originalItems;
  }

  // Overloaded: 5x original items (50 * 5 = 250)
  const overloaded: WorkItem[] = [];
  const totalCopies = 5;

  for (let batch = 0; batch < totalCopies; batch += 1) {
    for (let index = 0; index < originalItems.length; index += 1) {
      const source = originalItems[index];
      if (batch === 0) {
        overloaded.push(source);
        continue;
      }

      // Deterministic unique ID: WRD-101 -> WRD-201..WRD-550
      const numericSuffix = 101 + batch * 100 + index;
      overloaded.push({
        ...source,
        id: `WRD-${numericSuffix}`,
      });
    }
  }

  return overloaded;
}
