/** localStorage settings utility. */

export interface AppSettings {
  displayFormat: "compact" | "detailed";
  showMetrics: boolean;
  showTimestamps: boolean;
}

const SETTINGS_KEY = "settings";

const DEFAULTS: AppSettings = {
  displayFormat: "compact",
  showMetrics: true,
  showTimestamps: true,
};

/** Read settings from localStorage with SSR safety. */
export function getSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULTS;

  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULTS, ...parsed };
  } catch {
    return DEFAULTS;
  }
}

/** Merge partial settings into existing and persist. */
export function saveSettings(partial: Partial<AppSettings>): AppSettings {
  const current = getSettings();
  const next = { ...current, ...partial };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  return next;
}
