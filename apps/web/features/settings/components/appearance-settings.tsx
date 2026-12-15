"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

const OPTIONS = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
] as const;

const noSubscription = () => () => {};

// The theme moved out of the account menu into the app's settings
// (2026-12-15): the menu holds places (profile, settings), not switches.
export function AppearanceSettings() {
  const t = useTranslations("Settings");
  const { theme, setTheme } = useTheme();
  // next-themes only knows the stored theme in the browser: false while
  // rendering on the server, true once on the client.
  const mounted = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  const current = mounted ? (theme ?? "light") : undefined;

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-medium">{t("appearance")}</h2>
        <p className="mt-1 text-sm text-fg-2">{t("appearanceHint")}</p>
      </div>
      <div role="radiogroup" aria-label={t("theme")} className="grid max-w-xl grid-cols-3 gap-3">
        {OPTIONS.map(({ value, icon: Icon }) => {
          const selected = current === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setTheme(value)}
              className={`flex flex-col items-start gap-3 rounded-xl border bg-card p-4 text-left transition-colors duration-fast ${
                selected
                  ? "border-cobalt ring-1 ring-cobalt"
                  : "border-hairline hover:border-hairline-strong"
              }`}
            >
              <Icon className={`size-5 ${selected ? "text-cobalt" : "text-fg-3"}`} aria-hidden="true" />
              <span className="text-sm font-medium">{t(`theme_${value}`)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
