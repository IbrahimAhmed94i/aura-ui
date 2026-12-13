import { Card } from "@aura/ui";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AppShell } from "../../../components/dashboard/app-shell";
import { LanguageSwitcher } from "../../../components/dashboard/language-switcher";
import { ThemeToggle } from "../../../components/dashboard/theme-toggle";
import { ShipmentsWorkspace } from "../../../features/shipments/components/shipments-workspace";
import { listShipments } from "../../../features/shipments/data/shipment-store";

const sections = ["shipments", "warehouses", "analytics", "settings"] as const;

interface SectionPageProps {
  params: Promise<{ locale: string; section: string }>;
}

function countBy(values: string[]) {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}

export default async function SectionPage({ params }: SectionPageProps) {
  const { locale, section } = await params;
  const activeSection = sections.find((candidate) => candidate === section);
  if (!activeSection) notFound();
  setRequestLocale(locale);

  const navigation = await getTranslations("navigation");
  const dashboard = await getTranslations("dashboard");
  const grid = await getTranslations("grid");
  const shell = await getTranslations("shell");
  const format = new Intl.NumberFormat(locale);

  const rows =
    activeSection === "warehouses"
      ? countBy(listShipments().map((item) => item.warehouse))
      : activeSection === "analytics"
        ? countBy(listShipments().map((item) => item.status))
        : [];
  const max = rows[0]?.[1] ?? 1;

  return (
    <AppShell activeSection={activeSection}>
      <div className="mx-auto max-w-screen-2xl space-y-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-brand">{dashboard("eyebrow")}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">{navigation(activeSection)}</h1>
        </div>

        {activeSection === "shipments" && <ShipmentsWorkspace />}

        {rows.length > 0 && (
          <Card className="space-y-4 p-6">
            {rows.map(([key, count]) => (
              <div key={key}>
                <div className="flex justify-between gap-4 text-sm text-ink">
                  <bdi>{activeSection === "analytics" ? grid(key) : key}</bdi>
                  <span>{format.format(count)}</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-canvas" aria-hidden="true">
                  <div className="h-2 rounded-full bg-brand" style={{ width: `${(count / max) * 100}%` }} />
                </div>
              </div>
            ))}
          </Card>
        )}

        {activeSection === "settings" && (
          <Card className="flex items-center gap-4 p-6">
            <span className="text-sm text-ink">{shell("switchLanguage")}</span>
            <LanguageSwitcher />
            <ThemeToggle />
          </Card>
        )}
      </div>
    </AppShell>
  );
}
