import { Card } from "@aura/ui";
import { useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { AppShell } from "../../../components/dashboard/app-shell";

const sections = ["shipments", "warehouses", "analytics", "settings"] as const;

interface SectionPageProps {
  params: Promise<{ section: string }>;
}

export default async function SectionPage({ params }: SectionPageProps) {
  const { section } = await params;
  const activeSection = sections.find((candidate) => candidate === section);
  if (!activeSection) notFound();

  const navigation = useTranslations("navigation");
  const dashboard = useTranslations("dashboard");

  return (
    <AppShell activeSection={activeSection}>
      <div className="mx-auto max-w-screen-2xl space-y-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-brand">
            {dashboard("eyebrow")}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
            {navigation(activeSection)}
          </h1>
        </div>
        <Card className="p-8">
          <p className="text-sm text-muted">{dashboard("sectionComingSoon")}</p>
        </Card>
      </div>
    </AppShell>
  );
}
