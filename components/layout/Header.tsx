"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserButton, SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { Sun, Moon, Settings } from "lucide-react";

function ESTClock() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      setTime(
        new Date().toLocaleTimeString("en-US", {
          timeZone: "America/New_York",
          hour: "numeric",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  if (!time) return null;

  return (
    <span className="text-xs font-mono text-green tabular-nums">
      {time} <span className="text-green/60">EST</span>
    </span>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  return (
    <button
      onClick={toggle}
      className="p-1.5 rounded text-ink-muted hover:text-ink transition-colors"
      aria-label="Toggle theme"
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

export function Header() {
  return (
    <header className="border-b border-stroke bg-panel sticky top-0 z-50">
      <div className="max-w-[1600px] mx-auto px-3 h-11 flex items-center justify-between">
        <Link
          href="/dashboard"
          className="text-lg font-bold tracking-tight"
        >
          <span className="text-green">terminal</span>
          <span className="text-ink-muted">app</span>
        </Link>

        <div className="flex items-center gap-3">
          <ESTClock />
          <Link
            href="/settings"
            className="text-ink-muted hover:text-ink transition-colors flex items-center gap-1.5"
          >
            <Settings size={16} />
            <span className="text-sm hidden sm:inline">Settings</span>
          </Link>
          <ThemeToggle />
          <SignedIn>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8",
                },
              }}
            />
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <button className="px-4 py-1.5 text-sm bg-green-dim text-green rounded hover:opacity-80 transition-opacity">
                Sign In
              </button>
            </SignInButton>
          </SignedOut>
        </div>
      </div>
    </header>
  );
}
