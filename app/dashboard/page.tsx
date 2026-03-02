"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import useSWR from "swr";
import { Panel } from "@/components/shared/Panel";
import { ExampleCard } from "@/components/dashboard/ExampleCard";
import { CommandPalette } from "@/components/shared/CommandPalette";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { fetchItems } from "@/lib/api";
import type { Item } from "@/lib/types";
import { RefreshCw } from "lucide-react";

export default function DashboardPage() {
  const [collapsedPanels, setCollapsedPanels] = useState<Record<string, boolean>>({});
  const togglePanel = (key: string) =>
    setCollapsedPanels((prev) => ({ ...prev, [key]: !prev[key] }));

  // Resizable top/bottom split
  const [splitPct, setSplitPct] = useState(60);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem("dashboard-split");
    if (saved) setSplitPct(Number(saved));
  }, []);

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (dragging.current && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientY - rect.top) / rect.height) * 100;
      setSplitPct(Math.min(80, Math.max(20, pct)));
    }
  }, []);

  const onMouseUp = useCallback(() => {
    dragging.current = false;
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    setSplitPct((v) => {
      localStorage.setItem("dashboard-split", String(v));
      return v;
    });
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [onMouseMove, onMouseUp]);

  const isMobile = useMediaQuery("(max-width: 1023px)");

  // Fetch example data from API
  const { data: items, isLoading } = useSWR("items", fetchItems, {
    refreshInterval: 30000,
  });

  // Mobile: simple stacked layout
  if (isMobile) {
    return (
      <div className="space-y-2">
        <CommandPalette />
        <Panel title="Overview">
          <div className="grid grid-cols-2 gap-2">
            <ExampleCard label="Active" value="12" status="positive" />
            <ExampleCard label="Pending" value="5" status="neutral" />
            <ExampleCard label="Errors" value="2" status="negative" />
            <ExampleCard label="Uptime" value="99.9%" status="positive" />
          </div>
        </Panel>
        <Panel title="Items">
          <ItemList items={items ?? []} loading={isLoading} />
        </Panel>
      </div>
    );
  }

  // Desktop: resizable split panels
  return (
    <div ref={containerRef} className="h-[calc(100vh-4.5rem)] flex flex-col">
      <CommandPalette />

      {/* Top section */}
      <div className="min-h-0 flex gap-2" style={{ height: `${splitPct}%` }}>
        <Panel
          title="Overview"
          className="flex-1"
          collapsed={collapsedPanels.overview}
          onToggle={() => togglePanel("overview")}
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-4">
            <ExampleCard label="Active" value="12" status="positive" />
            <ExampleCard label="Pending" value="5" status="neutral" />
            <ExampleCard label="Errors" value="2" status="negative" />
            <ExampleCard label="Uptime" value="99.9%" status="positive" />
          </div>
          <div className="text-sm text-ink-muted">
            Replace this panel with your domain-specific components.
            The theme system, Panel component, and layout are ready to use.
          </div>
        </Panel>

        <Panel
          title="Items"
          className="flex-1"
          trailing={
            <button className="p-0.5 rounded text-ink-muted hover:text-green transition-colors">
              <RefreshCw size={12} />
            </button>
          }
          collapsed={collapsedPanels.items}
          onToggle={() => togglePanel("items")}
        >
          <ItemList items={items ?? []} loading={isLoading} />
        </Panel>
      </div>

      {/* Drag handle */}
      <div
        className="h-2.5 flex-shrink-0 cursor-row-resize group flex items-center justify-center"
        onMouseDown={() => {
          dragging.current = true;
          document.body.style.cursor = "row-resize";
          document.body.style.userSelect = "none";
        }}
      >
        <div className="w-10 h-1 rounded-full bg-stroke group-hover:bg-green transition-colors" />
      </div>

      {/* Bottom section */}
      <div className="min-h-0 flex gap-2" style={{ height: `${100 - splitPct}%` }}>
        <Panel
          title="Activity Log"
          className="flex-[3]"
          collapsed={collapsedPanels.log}
          onToggle={() => togglePanel("log")}
        >
          <div className="text-sm text-ink-muted py-4 text-center">
            Add your data tables, charts, or activity feeds here.
          </div>
        </Panel>
        <Panel
          title="Performance"
          className="flex-[2]"
          collapsed={collapsedPanels.perf}
          onToggle={() => togglePanel("perf")}
        >
          <div className="text-sm text-ink-muted py-4 text-center">
            Add charts or summary metrics here.
          </div>
        </Panel>
      </div>
    </div>
  );
}

function ItemList({ items, loading }: { items: Item[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-10 rounded" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-6">
        <p className="text-ink-muted text-sm">No items yet</p>
        <p className="text-ink-faint text-xs mt-1">
          Items will appear here when created via the API.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between px-2 py-1.5 rounded border border-stroke hover:bg-panel-hover transition-colors"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm text-ink truncate">{item.name}</span>
          </div>
          <span
            className={`text-2xs font-bold px-1.5 py-0.5 rounded ${
              item.status === "active"
                ? "bg-green-dim text-green"
                : item.status === "error"
                  ? "bg-red-dim text-red"
                  : "bg-amber-dim text-amber"
            }`}
          >
            {item.status.toUpperCase()}
          </span>
        </div>
      ))}
    </div>
  );
}
