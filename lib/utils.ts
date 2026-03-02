/** Utility functions for formatting and display. */

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a decimal as a signed percentage string. */
export function formatPercent(value: number): string {
  const pct = value * 100;
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`;
}

/** Format a number as currency with sign. */
export function formatCurrency(value: number | null, prefix = "$"): string {
  if (value === null || value === undefined) return "-";
  return `${value >= 0 ? "+" : ""}${prefix}${Math.abs(value).toFixed(2)}`;
}

/** Get status badge styling. */
export function statusBadge(status: string | null): {
  text: string;
  className: string;
} {
  switch (status) {
    case "active":
      return { text: "Active", className: "bg-green-dim text-green" };
    case "error":
      return { text: "Error", className: "bg-red-dim text-red" };
    case "pending":
      return { text: "Pending", className: "bg-amber-dim text-amber" };
    case "complete":
      return { text: "Done", className: "bg-blue-dim text-blue" };
    default:
      return { text: status || "-", className: "bg-panel-hover text-ink-secondary" };
  }
}

/** Get color class for severity level. */
export function severityColor(level: string): string {
  switch (level) {
    case "high":
      return "text-green";
    case "medium":
      return "text-amber";
    case "low":
      return "text-red";
    default:
      return "text-ink-muted";
  }
}
