# All Work — Production Studio Dashboard

A redesigned **All Work** triage and production tracking dashboard built from the studio's real JSON datasets (`data/work-items.json` and `data/people-and-clients.json`).

In the starting screen, all 50 jobs shared identical visual weight in a flat table, forcing a producer or account manager opening the screen at 10:00 AM to scan every row to spot late, blocked, or urgent deliverables. This redesign restructures the hierarchy around immediate triage while keeping the complete dataset searchable, filterable, and responsive on desktop, tablet, and mobile in both light and dark themes.

---

## 1. The Three Questions This Dashboard Answers

A person opening the dashboard at 10:00 AM can answer three core questions in under five seconds:

1. **Which unfinished jobs are overdue?**
   - Highlighted by the **Overdue** attention card (`10` jobs in the normal dataset), crimson `Nd overdue` badges, and Tiers 1–2 of the **Needs Attention** queue.
2. **Which jobs are blocked and need intervention?**
   - Highlighted by the **Blocked** attention card (`4` jobs), amber **Blocked** status badges, and Tier 1 (`WRD-128`, both overdue and blocked) and Tier 3 of **Needs Attention**.
3. **What should I prioritise today?**
   - Highlighted by the **Due Today** (`5`) and **Urgent** (`5`) summary cards alongside a deduplicated **Needs Attention** triage queue ordered strictly by intervention severity (`Overdue & Blocked` → `Overdue` → `Blocked` → `Urgent` → `Due Today`).

---

## 2. Design Decisions: What Was Moved, Grouped, Hidden, or Removed (and Why)

- **Moved up (Promoted to top of hierarchy):**
  - Computed attention metrics (**Overdue**, **Blocked**, **Due Today**, **Urgent**) sit immediately below the page header as interactive filter cards, followed by the **Needs Attention** triage queue (`22` unique items out of `50`). Late and blocked work no longer hides mid-table.
- **Grouped:**
  - **Client** and **Brand** are grouped into a single `Client / Brand` column in the desktop table (`Sunrise Foods` / `Sunrise Chai`) to reduce horizontal clutter and make room for clearer status, priority, and overdue indicators.
  - **Table rows on mobile (`< 768px`):** The multi-column table converts into scannable job cards with left severity borders, while filter selects group inside a bottom **Filters** sheet.
  - **Sidebar client navigation:** Generated dynamically from `data/people-and-clients.json`, showing total job counts and an inline `!` indicator for clients with overdue or blocked work.
- **Hidden behind an intentional interaction:**
  - **Full owner names and roles** (`Riya Menon · Producer`, etc.) are resolved from `data/people-and-clients.json` and revealed on hover tooltips in the table and inside the slide-over **Job Detail Sheet** when clicking any row or Needs Attention item, keeping table cells compact without dropping team attribution.
  - **Non-urgent / completed queue depth:** The **Needs Attention** list defaults to the top 6 most urgent items with an expand toggle (`Show all ...`) and tier tabs, and the full table paginates (`25 / 50 / 100` rows per page) so even 250 items remain fast and navigable.
- **Removed:**
  - **Non-functional placeholder sidebar links** (`Shoots`, `Post`, `Deliveries`, `Admin`, `Hiring` from the original `index.html`) were removed because those pages do not exist. Every control in the sidebar, header, cards, and table performs real state updates.
  - **Unnecessary decorative flair:** No synthetic charts, fake blocker descriptions, or hardcoded counts were added; all values derive strictly from the JSON files.

---

## 3. How Metrics & Prioritization Are Calculated

All date calculations treat the `today` field in `data/work-items.json` (`2026-11-20`) as the current date—never the host computer's clock.

- **Overdue:** `due < today` AND `status !== "done"` (`10` items in Normal state)
- **Blocked:** `status === "blocked"` (`4` items)
- **Due Today:** `due === today` AND `status !== "done"` (`5` items)
- **Urgent:** `priority === "urgent"` AND `status !== "done"` (`5` items)

Because categories overlap (for example, `WRD-128` is both overdue and blocked, and `WRD-104` is both overdue and urgent), the UI never sums the four summary cards into a fake unique total. Instead, **Needs Attention** deduplicates items into mutually exclusive priority tiers:

1. **Overdue & Blocked**
2. **Other Overdue**
3. **Blocked** (not overdue)
4. **Urgent** (unfinished, not overdue or blocked)
5. **Other Due Today** (unfinished, not blocked or urgent)

Within each tier, items sort by priority weight (`urgent > high > normal > low`), then earliest due date, then job ID.

---

## 4. Technology Stack

- **Framework & Language:** React 19, Vite 6, TypeScript (strict mode)
- **Styling & UI Primitives:** Tailwind CSS v4, shadcn/ui-style Radix UI primitives (`Button`, `Card`, `Badge`, `Input`, `Select`, `Tabs`, `Tooltip`, `Sheet`, `DropdownMenu`, `Table`, `Separator`)
- **Table & State Logic:** `@tanstack/react-table` (sorting, pagination, row model)
- **Dates, Icons & Notifications:** `date-fns`, `lucide-react`, `sonner`

The original JSON files remain untouched in `data/`. A small Vite plugin in `vite.config.ts` serves `/data/*.json` directly from `data/` during development and emits them into `dist/data/` for production builds.

---

## 5. Installation & Development Commands

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Type-check with TypeScript
npm run typecheck

# Build for production (runs tsc -b && vite build)
npm run build

# Preview the production build locally
npm run preview
```

---

## 6. Testing the Three Required Data States

Use the discreet **Demo** selector in the top-right header (or mobile header) to switch between all three states at runtime:

1. **Normal (`50`):** Loads the exact 50 items from `data/work-items.json` (`10` overdue, `4` blocked, `5` due today, `5` urgent, `22` unique attention items).
2. **Empty (`0`):** Empties the active dataset to verify the zero-item empty state and one-click dataset recovery. You can also test the filtered empty state in Normal mode by combining filters (e.g., filtering by `Blocked` + `Done` or searching a non-existent ID).
3. **Overloaded (`250`):** Deterministically clones the 50-item dataset 5× (`WRD-101`–`WRD-150` and `WRD-201`–`WRD-550`), preserving all client/brand/owner relationships and scaling summary metrics 5× while testing sorting, search, filters, Needs Attention expansion, and table pagination (`25 / 50 / 100` rows per page).

---

## 7. Project Structure

```text
data/
  people-and-clients.json    # Original team & client/brand directory (untouched)
  work-items.json            # Original 50 studio jobs + today date (untouched)
src/
  components/
    dashboard/               # PageHeader, AttentionSummary, NeedsAttentionSection
    filters/                 # WorkFiltersBar, active filter chips, mobile filter Sheet
    layout/                  # AppShell, responsive Sidebar + mobile navigation Sheet
    shared/                  # StatusBadge, PriorityBadge, OwnerAvatars, ThemeToggle, DemoStateControl, StateFeedback
    ui/                      # Reusable Tailwind + Radix UI primitives
    work/                    # WorkTable (TanStack Table + mobile cards), JobDetailSheet
  hooks/                     # useTheme (localStorage + no-flash), useWorkData (fetch + enrichment)
  lib/                       # work-metrics.ts, demo-datasets.ts, utils.ts
  types/                     # Strict TypeScript interfaces for work items, directory, and filters
```

---

## 8. How AI Tools Were Used

AI coding assistance was used during this assignment to:
- Scaffold the Vite + React + TypeScript + Tailwind CSS + Radix UI component setup and folder structure.
- Draft modular TypeScript utilities for date comparisons against `today`, attention-tier ranking, and deterministic 5× dataset cloning.
- Accelerate implementation of responsive table/card layouts, light/dark theme tokens, and documentation, followed by manual verification of type checks, production builds, and exact JSON data calculations.
