"use client";

import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("shell");
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? t("switchToLight") : t("switchToDark")}
      className="grid size-9 place-items-center rounded-lg border border-line text-ink hover:bg-canvas focus-visible:outline"
    >
      <span aria-hidden="true">{isDark ? <Sun size={17} /> : <Moon size={17} />}</span>
    </button>
  );
}
