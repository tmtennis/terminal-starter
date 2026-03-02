"use client";

import { Minus, Plus } from "lucide-react";

interface PanelProps {
  title: string;
  trailing?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  collapsed?: boolean;
  onToggle?: () => void;
}

export function Panel({
  title,
  trailing,
  children,
  className = "",
  style,
  collapsed,
  onToggle,
}: PanelProps) {
  return (
    <div
      className={`border border-stroke rounded-lg bg-panel flex flex-col overflow-hidden ${collapsed ? "" : "min-h-0"} ${className}`}
      style={collapsed ? undefined : style}
    >
      <div className="flex items-center justify-between px-3 py-1 bg-panel-alt border-b border-stroke shrink-0">
        <span className="text-xs uppercase text-ink-secondary tracking-wider font-medium">
          {title}
        </span>
        <div className="flex items-center gap-1.5">
          {!collapsed && trailing}
          {onToggle && (
            <button
              onClick={onToggle}
              className="p-0.5 rounded text-green hover:opacity-70 transition-opacity"
            >
              {collapsed ? <Plus size={12} /> : <Minus size={12} />}
            </button>
          )}
        </div>
      </div>
      {!collapsed && (
        <div className="flex-1 overflow-auto p-2 min-h-0">{children}</div>
      )}
    </div>
  );
}
