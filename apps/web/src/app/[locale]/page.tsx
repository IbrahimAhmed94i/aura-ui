"use client";

import { Card } from "@aura/ui";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AppShell } from "../../components/dashboard/app-shell";
import { generateShipments } from "../../features/shipments/data/generate-shipments";
import { KpiCard } from "../../features/shipments/components/kpi-card";
import { ShipmentGrid } from "../../features/shipments/components/shipment-grid";
import { LogisticsMapLoader } from "../../features/shipments/components/logistics-map-loader";
import type { Shipment } from "../../features/shipments/types";

const shipments = generateShipments();

export default function HomePage() {
  const locale = useLocale();
  const t = useTranslations("dashboard");
  const shell = useTranslations("shell");
  const numberFormatter = new Intl.NumberFormat(locale);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const reduceMotion = useReducedMotion();

  const metrics = [
    { label: t("activeShipments"), value: numberFormatter.format(2486), change: "+12.8%", trend: [42,44,43,47,49,52,54] },
    { label: t("onTimeDelivery"), value: "96.8%", change: "+2.4%", trend: [90,91,92,91,94,95,96] },
    { label: t("inTransit"), value: numberFormatter.format(1204), change: t("routeCount", { count: 38 }), trend: [18,21,19,24,22,25,27] },
    { label: t("exceptions"), value: numberFormatter.format(18), change: t("actionCount", { count: 6 }), tone: "warning" as const, trend: [12,15,13,16,14,19,18] },
  ];

  return (
    <AppShell>
      <div className="mx-auto max-w-screen-2xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-brand">
              {t("eyebrow")}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
              {t("title")}
            </h1>
            <p className="mt-1 text-sm text-muted">{t("description")}</p>
          </div>
          <p className="text-xs text-muted">{t("updated")}</p>
        </div>

        <section aria-label={shell("operationsSummary")} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <motion.div
              key={metric.label}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
            >
              <KpiCard
                label={metric.label}
                value={metric.value}
                change={metric.change}
                tone={"tone" in metric ? metric.tone : "positive"}
                trend={metric.trend}
              />
            </motion.div>
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
          <Card className="overflow-hidden p-5">
            <div className="mb-4">
              <h2 className="font-semibold text-ink">{shell("networkMap")}</h2>
              <p className="mt-1 text-xs text-muted">{t("updated")}</p>
            </div>
            <LogisticsMapLoader
              shipments={shipments}
              selectedId={selectedShipment?.id ?? null}
              onSelect={setSelectedShipment}
            />
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-ink">{shell("networkActivity")}</h2>
              <span className="flex items-center gap-2 text-xs text-muted">
                <span className="size-2 animate-pulse rounded-full bg-success" aria-hidden="true" />
                {shell("live")}
              </span>
            </div>
            <div className="mt-6 grid min-h-48 place-items-center rounded-lg border border-dashed border-line bg-canvas px-6 text-center">
              <div>
                <div className="mx-auto grid size-12 place-items-center rounded-full bg-brand/10 text-xl text-brand" aria-hidden="true">
                  ◉
                </div>
                <p className="mt-3 text-sm font-medium text-ink">{shell("networkMap")}</p>
                <p className="mt-1 text-xs text-muted">{t("networkActivityDescription", { count: 38 })}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-muted">
              <span>{t("onTimeRoutes")}</span>
              <span className="font-semibold text-ink" dir="ltr">34 / 38</span>
            </div>
            <Dialog.Root>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  className="mt-5 h-10 w-full rounded-lg border border-line text-sm font-medium text-ink hover:bg-canvas"
                >
                  {t("viewExceptions")}
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40" />
                <Dialog.Content
                  className="fixed inset-y-0 end-0 z-50 w-full max-w-md overflow-y-auto border-s border-line bg-surface p-6 shadow-2xl"
                >
                  <Dialog.Title className="text-xl font-semibold text-ink">
                    {t("exceptionQueue")}
                  </Dialog.Title>
                  <Dialog.Description className="mt-2 text-sm text-muted">
                    {t("exceptionDescription")}
                  </Dialog.Description>
                  <div className="mt-6 space-y-3">
                    {shipments
                      .filter((shipment) => shipment.status === "delayed" || shipment.status === "at_customs")
                      .slice(0, 8)
                      .map((shipment) => (
                        <button
                          key={shipment.id}
                          type="button"
                          onClick={() => setSelectedShipment(shipment)}
                          className="w-full rounded-lg border border-line p-4 text-start text-sm text-ink hover:bg-canvas"
                        >
                          <bdi dir="ltr" className="font-semibold text-brand">{shipment.id}</bdi>
                          <span className="mt-1 block text-xs text-muted">
                            {shipment.origin} → {shipment.destination}
                          </span>
                        </button>
                      ))}
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="mt-6 h-10 rounded-lg border border-line px-4 text-sm font-medium text-ink"
                    >
                      {t("close")}
                    </button>
                  </Dialog.Close>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </Card>
        </section>

        <section aria-labelledby="shipment-grid-heading">
          <h2 id="shipment-grid-heading" className="mb-3 text-lg font-semibold text-ink">
            {t("recentShipments")}
          </h2>
          <ShipmentGrid
            shipments={shipments}
            selectedId={selectedShipment?.id ?? null}
            onSelect={setSelectedShipment}
          />
        </section>
      </div>
    </AppShell>
  );
}
