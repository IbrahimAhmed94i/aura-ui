"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "../../i18n/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ChartNoAxesCombined,
  Menu,
  LayoutDashboard,
  PackageSearch,
  Settings2,
  X,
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = (
    <nav aria-label={shell("workspace")} className="space-y-1">
      {navigationKeys.map(([key, Icon]) => (
        <Link
          key={key}
          href={key === "overview" ? "/" : `/${key}`}
          aria-label={t(key)}
          aria-current={activeSection === key ? "page" : undefined}
          onClick={() => setMobileMenuOpen(false)}
          className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
            activeSection === key
              ? "bg-brand/10 text-brand"
              : "text-muted hover:bg-canvas hover:text-ink"
          }`}
        >
          <span className="grid size-5 place-items-center" aria-hidden="true">
            <Icon size={18} strokeWidth={1.8} />
          </span>
          <span>{t(key)}</span>
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-surface p-3 text-ink focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:outline-2 focus:outline-focus"
      >
        {shell("skipToContent")}
      </a>
      <aside className="hidden w-64 shrink-0 flex-col border-e border-line bg-surface px-4 py-5 md:flex">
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
        {navigation}

        <div className="mt-auto rounded-xl border border-line bg-canvas p-3 max-md:hidden">
          <p className="text-xs font-semibold text-ink">{shell("networkHealth")}</p>
          <p className="mt-1 flex items-center gap-2 text-xs text-muted">
            <span className="size-2 rounded-full bg-success" aria-hidden="true" />
            {shell("systemsOperational")}
          </p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex min-h-16 items-center justify-between gap-4 border-b border-line bg-surface px-6 max-sm:px-4">
          <Dialog.Root open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                aria-label={shell("openNavigation")}
                className="grid size-11 shrink-0 place-items-center rounded-lg border border-line text-ink focus-visible:outline md:hidden"
              >
                <Menu size={20} aria-hidden="true" />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 md:hidden" />
              <Dialog.Content className="fixed inset-y-0 start-0 z-50 w-[min(20rem,85vw)] overflow-y-auto border-e border-line bg-surface p-5 shadow-xl md:hidden">
                <div className="mb-6 flex items-center justify-between">
                  <Dialog.Title className="font-semibold text-ink">
                    {shell("workspace")}
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label={shell("closeNavigation")}
                      className="grid size-11 place-items-center rounded-lg border border-line text-ink"
                    >
                      <X size={18} aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>
                {navigation}
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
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
