import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "../../i18n/navigation";
import {
  ChartNoAxesCombined,
  LayoutDashboard,
  PackageSearch,
  Settings2,
  Warehouse,
} from "lucide-react";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";

const navigationKeys = [
  ["overview", LayoutDashboard],
  ["shipments", PackageSearch],
  ["warehouses", Warehouse],
  ["analytics", ChartNoAxesCombined],
  ["settings", Settings2],
] as const;

type NavigationKey = (typeof navigationKeys)[number][0];

interface AppShellProps {
  children: ReactNode;
  activeSection?: NavigationKey;
}

export function AppShell({
  children,
  activeSection = "overview",
}: AppShellProps) {
  const t = useTranslations("navigation");
  const shell = useTranslations("shell");

  return (
    <div className="flex min-h-screen">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-surface p-3 text-ink focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:outline-2 focus:outline-focus"
      >
        {shell("skipToContent")}
      </a>
      <aside className="flex w-64 shrink-0 flex-col border-e border-line bg-surface px-4 py-5 max-md:w-16 max-md:px-2">
        <Link href="/" className="mb-8 flex items-center gap-3 px-2">
          <span className="grid size-9 place-items-center rounded-xl bg-brand text-sm font-bold text-canvas" aria-hidden="true">
            A
          </span>
          <span className="sr-only">Aura Ops</span>
          <span aria-hidden="true" className="text-lg font-semibold tracking-tight text-ink max-md:hidden">
            Aura<span className="text-brand">Ops</span>
          </span>
        </Link>

        <div className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted max-md:hidden">
          {shell("workspace")}
        </div>
        <nav aria-label={shell("workspace")} className="space-y-1">
          {navigationKeys.map(([key, Icon]) => (
            <Link
              key={key}
              href={key === "overview" ? "/" : `/${key}`}
              aria-label={t(key)}
              aria-current={activeSection === key ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                activeSection === key
                  ? "bg-brand/10 text-brand"
                  : "text-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              <span className="grid size-5 place-items-center" aria-hidden="true">
                <Icon size={18} strokeWidth={1.8} />
              </span>
              <span className="max-md:hidden">{t(key)}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto rounded-xl border border-line bg-canvas p-3 max-md:hidden">
          <p className="text-xs font-semibold text-ink">{shell("networkHealth")}</p>
          <p className="mt-1 flex items-center gap-2 text-xs text-muted">
            <span className="size-2 rounded-full bg-success" aria-hidden="true" />
            {shell("systemsOperational")}
          </p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-line bg-surface px-6 max-sm:px-4">
          <label className="relative w-full max-w-md">
            <span className="sr-only">{shell("search")}</span>
            <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true">
              <span className="text-lg leading-none">⌕</span>
            </span>
            <input
              type="search"
              placeholder={shell("search")}
              className="h-10 w-full rounded-lg border border-line bg-canvas ps-9 pe-3 text-sm text-ink placeholder:text-muted focus:border-focus focus:outline-none focus:ring-2 focus:ring-focus/20"
            />
          </label>
          <div className="flex shrink-0 items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
            <button
              type="button"
              aria-label={`${shell("userMenu")}, AM`}
              className="grid size-9 place-items-center rounded-full bg-brand/10 text-sm font-semibold text-brand"
            >
              AM
            </button>
          </div>
        </header>
        <main id="main-content" className="p-6 max-sm:p-4">
          {children}
        </main>
      </div>
    </div>
  );
}
