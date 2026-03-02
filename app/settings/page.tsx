"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { getSettings, saveSettings, type AppSettings } from "@/lib/settings";

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>({
    displayFormat: "compact",
    showMetrics: true,
    showTimestamps: true,
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const handleSave = () => {
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/dashboard"
          className="text-sm text-ink-muted hover:text-ink transition-colors"
        >
          <ChevronLeft size={14} className="inline" /> Dashboard
        </Link>
        <h1 className="text-lg font-bold text-ink">Settings</h1>
      </div>

      <div className="space-y-4">
        {/* Display section */}
        <div className="border border-stroke rounded-lg bg-panel p-3 space-y-4">
          <h2 className="text-xs uppercase tracking-wider text-ink-muted font-medium">
            Display
          </h2>

          {/* Display format */}
          <div>
            <label className="text-sm font-medium text-ink block mb-1">
              Display Format
            </label>
            <p className="text-xs text-ink-muted mb-2">
              How data is displayed throughout the app.
            </p>
            <div className="flex gap-2">
              {(["compact", "detailed"] as const).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setSettings((s) => ({ ...s, displayFormat: fmt }))}
                  className={cn(
                    "px-4 py-2 text-sm font-mono rounded border transition-colors",
                    settings.displayFormat === fmt
                      ? "border-green bg-green-dim text-green"
                      : "border-stroke text-ink-secondary hover:text-ink hover:border-ink-muted"
                  )}
                >
                  {fmt === "compact" ? "Compact" : "Detailed"}
                </button>
              ))}
            </div>
          </div>

          {/* Toggle: Show Metrics */}
          <ToggleRow
            label="Show Metrics"
            description="Display metrics in the dashboard panels"
            checked={settings.showMetrics}
            onChange={(v) => setSettings((s) => ({ ...s, showMetrics: v }))}
          />

          {/* Toggle: Show Timestamps */}
          <ToggleRow
            label="Show Timestamps"
            description="Display timestamps on items and activity"
            checked={settings.showTimestamps}
            onChange={(v) => setSettings((s) => ({ ...s, showTimestamps: v }))}
          />
        </div>

        {/* Save */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            className="px-5 py-2 text-sm font-mono bg-green text-white rounded hover:opacity-90 transition-opacity"
          >
            Save Settings
          </button>
          {saved && <span className="text-sm text-green">Saved</span>}
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="text-sm font-medium text-ink">{label}</div>
        <div className="text-xs text-ink-muted">{description}</div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={cn(
          "relative w-10 h-5 rounded-full transition-colors",
          checked ? "bg-green" : "bg-stroke"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform",
            checked && "translate-x-5"
          )}
        />
      </button>
    </div>
  );
}
