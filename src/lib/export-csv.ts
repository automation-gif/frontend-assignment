import {
  ATTENTION_CATEGORY_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/lib/work-metrics";
import type { EnrichedWorkItem } from "@/types/work";

const CSV_HEADERS = [
  "ID",
  "Title",
  "Client",
  "Brand",
  "Type",
  "Status",
  "Priority",
  "Owners",
  "Due Date",
  "Days Overdue",
  "Attention Tier",
];

/**
 * Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR) and applies
 * RFC 4180 quoting so exported CSV files open cleanly in Excel/Sheets.
 */
function escapeCsvCell(value: string | number): string {
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildWorkItemsCsv(items: EnrichedWorkItem[]): string {
  const rows = [CSV_HEADERS.map(escapeCsvCell).join(",")];

  for (const item of items) {
    const ownersText = item.resolvedOwners
      .map((owner) =>
        owner.isKnown ? `${owner.name} (${owner.role})` : owner.initials,
      )
      .join("; ");

    const tierLabel = item.attentionCategory
      ? ATTENTION_CATEGORY_LABELS[item.attentionCategory]
      : item.isDone
        ? "Completed"
        : "Upcoming";

    rows.push(
      [
        item.id,
        item.title,
        item.client,
        item.brand,
        item.type,
        STATUS_LABELS[item.status],
        PRIORITY_LABELS[item.priority],
        ownersText,
        item.due,
        item.daysOverdue,
        tierLabel,
      ]
        .map(escapeCsvCell)
        .join(","),
    );
  }

  // UTF-8 BOM ensures Excel decodes em-dashes and accents cleanly.
  return `\uFEFF${rows.join("\r\n")}`;
}

export function downloadWorkItemsCsv(
  items: EnrichedWorkItem[],
  filename: string,
): void {
  const csv = buildWorkItemsCsv(items);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
