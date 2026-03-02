"use client";

import { useEffect, useState } from "react";
import { Command } from "cmdk";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  // Keyboard shortcut: Cmd+K / Ctrl+K
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      />

      {/* Dialog */}
      <div className="relative max-w-lg mx-auto mt-[15vh]">
        <Command
          className="bg-panel border border-stroke rounded-lg shadow-2xl overflow-hidden"
          loop
        >
          <div className="flex items-center gap-2 px-3 border-b border-stroke">
            <Search size={14} className="text-ink-muted shrink-0" />
            <Command.Input
              placeholder="Search pages, actions..."
              className="w-full py-2.5 text-sm bg-transparent text-ink placeholder:text-ink-faint outline-none"
              autoFocus
            />
            <kbd className="text-2xs text-ink-faint bg-panel-alt border border-stroke rounded px-1.5 py-0.5 font-mono shrink-0">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-72 overflow-auto p-1.5">
            <Command.Empty className="py-6 text-center text-sm text-ink-muted">
              No results found.
            </Command.Empty>

            {/* Navigation */}
            <Command.Group
              heading={
                <span className="text-2xs uppercase tracking-wider text-ink-muted px-2">
                  Pages
                </span>
              }
            >
              <Command.Item
                value="dashboard"
                onSelect={() => {
                  router.push("/dashboard");
                  setOpen(false);
                }}
                className="flex items-center justify-between px-2 py-1.5 rounded text-sm cursor-pointer data-[selected=true]:bg-green-dim data-[selected=true]:text-green transition-colors"
              >
                <span>Dashboard</span>
                <span className="text-xs text-ink-muted">/dashboard</span>
              </Command.Item>
              <Command.Item
                value="settings"
                onSelect={() => {
                  router.push("/settings");
                  setOpen(false);
                }}
                className="flex items-center justify-between px-2 py-1.5 rounded text-sm cursor-pointer data-[selected=true]:bg-green-dim data-[selected=true]:text-green transition-colors"
              >
                <span>Settings</span>
                <span className="text-xs text-ink-muted">/settings</span>
              </Command.Item>
            </Command.Group>

            {/* Actions */}
            <Command.Group
              heading={
                <span className="text-2xs uppercase tracking-wider text-ink-muted px-2">
                  Actions
                </span>
              }
            >
              <Command.Item
                value="toggle theme"
                onSelect={() => {
                  document.documentElement.classList.toggle("dark");
                  const isDark = document.documentElement.classList.contains("dark");
                  localStorage.setItem("theme", isDark ? "dark" : "light");
                  setOpen(false);
                }}
                className="flex items-center px-2 py-1.5 rounded text-sm cursor-pointer data-[selected=true]:bg-green-dim data-[selected=true]:text-green transition-colors"
              >
                Toggle Theme
              </Command.Item>
            </Command.Group>
          </Command.List>

          <div className="border-t border-stroke px-3 py-1.5 flex items-center gap-3 text-2xs text-ink-faint">
            <span><kbd className="font-mono bg-panel-alt border border-stroke rounded px-1">↑↓</kbd> navigate</span>
            <span><kbd className="font-mono bg-panel-alt border border-stroke rounded px-1">↵</kbd> select</span>
            <span><kbd className="font-mono bg-panel-alt border border-stroke rounded px-1">esc</kbd> close</span>
          </div>
        </Command>
      </div>
    </div>
  );
}
