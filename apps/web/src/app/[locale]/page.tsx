"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Card } from "@aura/ui";
import { motion, useReducedMotion } from "motion/react";
import { useCallback, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AppShell } from "../../components/dashboard/app-shell";
import { ErrorBoundary } from "../../components/error-boundary";
import { KpiCard } from "../../features/shipments/components/kpi-card";
import { LogisticsMapLoader } from "../../features/shipments/components/logistics-map-loader";
import { ShipmentDetailDrawer } from "../../features/shipments/components/shipment-detail-drawer";
import { ShipmentGrid } from "../../features/shipments/components/shipment-grid";
import { useLiveShipments } from "../../features/shipments/hooks/use-live-shipments";
import { useShipments } from "../../features/shipments/hooks/use-shipments";
import type { Shipment, ShipmentLiveEvent } from "../../features/shipments/types";

type UserRole = "viewer" | "operator" | "supervisor";

function SectionLoading({
  label,
  variant = "kpi",
}: {
  label: string;
  variant?: "kpi" | "map" | "grid";
}) {
  if (variant === "map") {
    return (
      <div
        role="status"
        aria-label={label}
        className="h-[440px] animate-pulse rounded-xl bg-canvas"
      />
    );
  }
  if (variant === "grid") {
    return (
      <div
        role="status"
        aria-label={label}
        className="h-[592px] animate-pulse rounded-xl bg-canvas"
      />
    );
  }
  return (
    <div
      role="status"
      aria-label={label}
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-[152px] animate-pulse rounded-xl bg-canvas" />
      ))}
    </div>
  );
}

export default function HomePage() {
  const locale = useLocale();
  const t = useTranslations("dashboard");
  const shell = useTranslations("shell");
  const workflow = useTranslations("workflow");
  const grid = useTranslations("grid");
  const map = useTranslations("map");
  const query = useShipments();
  const reduceMotion = useReducedMotion();
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [exceptionQueueOpen, setExceptionQueueOpen] = useState(false);
  const [selectedHub, setSelectedHub] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole>("operator");
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const shipments = query.data?.shipments ?? [];
  const selectedShipment =
    shipments.find((shipment) => shipment.id === selectedShipmentId) ?? null;

  const onLiveEvent = useCallback(
    (event: ShipmentLiveEvent) => {
      const current = shipments.find((shipment) => shipment.id === event.shipmentId);
      setLastUpdated(new Date(event.updatedAt));
      setLiveAnnouncement(
        workflow("liveShipmentUpdate", {
          id: event.shipmentId,
          status: grid(event.status),
          destination: current?.destination ?? "",
        }),
      );
    },
    [grid, shipments, workflow],
  );
  const liveConnected = useLiveShipments(onLiveEvent);

  const activeShipments = useMemo(
    () => shipments.filter((shipment) => shipment.status !== "delivered"),
    [shipments],
  );
  const delayedShipments = useMemo(
    () =>
      shipments.filter(
        (shipment) => shipment.status === "delayed" || shipment.status === "at_customs",
      ),
    [shipments],
  );
  const onTimeRate = activeShipments.length
    ? Math.round(
        (activeShipments.filter((shipment) => shipment.status === "on_track").length /
          activeShipments.length) *
          1000,
      ) / 10
    : 0;
  const numberFormatter = new Intl.NumberFormat(locale);
  const percentageFormatter = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const metrics = [
    {
      label: t("activeShipments"),
      value: numberFormatter.format(activeShipments.length),
      change: t("activeNetworkCount", { count: 38 }),
      trend: [42, 44, 43, 47, 49, 52, 54],
    },
    {
      label: t("onTimeDelivery"),
      value: `${percentageFormatter.format(onTimeRate)}%`,
      change: t("fromLastPeriod", { value: "+2.4%" }),
      trend: [90, 91, 92, 91, 94, 95, 96],
    },
    {
      label: t("inTransit"),
      value: numberFormatter.format(
        shipments.filter((shipment) => shipment.status === "in_transit").length,
      ),
      change: t("routeCount", { count: 38 }),
      trend: [18, 21, 19, 24, 22, 25, 27],
    },
    {
      label: t("exceptions"),
      value: numberFormatter.format(delayedShipments.length),
      change: t("actionCount", { count: delayedShipments.filter((item) => item.status === "delayed").length }),
      tone: "warning" as const,
      trend: [12, 15, 13, 16, 14, 19, 18],
    },
  ];

  const openShipment = (shipment: Shipment) => {
    setSelectedShipmentId(shipment.id);
    setDrawerOpen(true);
    setExceptionQueueOpen(false);
  };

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
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs text-muted">
              {workflow("actingRole")}
              <select
                value={role}
                onChange={(event) => setRole(event.currentTarget.value as UserRole)}
                className="ms-2 min-h-11 rounded-lg border border-line bg-surface px-3 text-sm text-ink"
              >
                {(["viewer", "operator", "supervisor"] as const).map((value) => (
                  <option key={value} value={value}>{workflow(value)}</option>
                ))}
              </select>
            </label>
            <p className="flex items-center gap-2 text-xs text-muted" role="status">
              <span
                className={`size-2 rounded-full ${liveConnected ? "bg-success" : "bg-warning"}`}
                aria-hidden="true"
              />
              {liveConnected ? shell("live") : shell("reconnecting")}
              {lastUpdated && (
                <span>
                  · {workflow("lastUpdated", {
                    time: new Intl.DateTimeFormat(locale, {
                      timeStyle: "short",
                      timeZone: "UTC",
                    }).format(lastUpdated),
                  })}
                </span>
              )}
            </p>
          </div>
        </div>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </p>
        {query.isError && query.data && (
          <div role="alert" className="rounded-lg border border-warning/40 bg-surface p-3 text-sm text-ink">
            {workflow("staleData")}
            <button type="button" onClick={() => void query.refetch()} className="ms-3 min-h-11 underline">
              {workflow("retry")}
            </button>
          </div>
        )}

        <ErrorBoundary
          title={workflow("kpiUnavailable")}
          description={workflow("sectionFailure")}
          retryLabel={workflow("retry")}
          onRetry={() => void query.refetch()}
        >
          {query.isPending ? (
            <SectionLoading label={workflow("loadingSummary")} />
          ) : query.isError && !query.data ? (
            <div role="alert" className="rounded-xl border border-danger/40 bg-surface p-5">
              <p className="text-sm text-ink">{workflow("loadFailed")}</p>
              <button type="button" onClick={() => void query.refetch()} className="mt-3 min-h-11 underline">
                {workflow("retry")}
              </button>
            </div>
          ) : (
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
          )}
        </ErrorBoundary>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
          <Card className="overflow-hidden p-5">
            <div className="mb-4">
              <h2 className="font-semibold text-ink">{shell("networkMap")}</h2>
              <p className="mt-1 text-xs text-muted">{t("networkActivityDescription", { count: 38 })}</p>
            </div>
            <ErrorBoundary
              title={workflow("mapUnavailable")}
              description={workflow("mapAlternative")}
              retryLabel={workflow("retryMap")}
            >
              {query.isPending ? (
                <SectionLoading label={workflow("loadingMapData")} variant="map" />
              ) : query.isError && !query.data ? (
                <div
                  role="alert"
                  className="grid min-h-[440px] place-content-center rounded-xl border border-danger/40 bg-canvas p-6 text-center"
                >
                  <p className="text-sm text-ink">{workflow("loadFailed")}</p>
                  <button
                    type="button"
                    onClick={() => void query.refetch()}
                    className="mt-3 min-h-11 underline"
                  >
                    {workflow("retryMap")}
                  </button>
                </div>
              ) : (
                <LogisticsMapLoader
                  shipments={shipments}
                  selectedId={selectedShipmentId}
                  selectedHub={selectedHub}
                  onSelect={openShipment}
                  onHubChange={setSelectedHub}
                />
              )}
            </ErrorBoundary>
          </Card>

          <ErrorBoundary
            title={workflow("exceptionQueueUnavailable")}
            description={workflow("sectionFailure")}
            retryLabel={workflow("retry")}
            onRetry={() => void query.refetch()}
          >
            <Card className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-semibold text-ink">{shell("networkActivity")}</h2>
                <span className="text-xs text-muted">{workflow("exceptionCount", { count: delayedShipments.length })}</span>
              </div>
              <div className="mt-5 space-y-3">
                {query.isPending ? (
                  <div
                    className="h-48 animate-pulse rounded-lg bg-canvas"
                    role="status"
                    aria-label={workflow("loadingExceptions")}
                  />
                ) : query.isError && !query.data ? (
                  <div role="alert" className="rounded-lg border border-danger/40 p-4">
                    <p className="text-sm text-ink">{workflow("loadFailed")}</p>
                    <button
                      type="button"
                      onClick={() => void query.refetch()}
                      className="mt-2 min-h-11 underline"
                    >
                      {workflow("retry")}
                    </button>
                  </div>
                ) : delayedShipments.slice(0, 3).map((shipment) => (
                  <button
                    key={shipment.id}
                    type="button"
                    onClick={() => openShipment(shipment)}
                    className="min-h-16 w-full rounded-lg border border-line p-3 text-start hover:bg-canvas focus-visible:outline"
                  >
                    <bdi dir="ltr" className="font-semibold text-brand">{shipment.id}</bdi>
                    <span className="mt-1 block text-xs text-muted">
                      {map(shipment.origin.toLowerCase().replaceAll(" ", ""))} → {map(shipment.destination.toLowerCase().replaceAll(" ", ""))}
                      {" · "}{grid(shipment.status)}
                    </span>
                  </button>
                ))}
                {!query.isPending && !query.isError && delayedShipments.length === 0 && (
                  <p className="rounded-lg bg-canvas p-4 text-sm text-muted">{workflow("noExceptions")}</p>
                )}
              </div>
              <Dialog.Root open={exceptionQueueOpen} onOpenChange={setExceptionQueueOpen}>
                <Dialog.Trigger asChild>
                  <button type="button" className="mt-4 min-h-11 w-full rounded-lg border border-line text-sm font-medium text-ink hover:bg-canvas">
                    {t("viewExceptions")}
                  </button>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40" />
                  <Dialog.Content className="fixed inset-y-0 end-0 z-50 w-full max-w-md overflow-y-auto border-s border-line bg-surface p-6 shadow-2xl">
                    <Dialog.Title className="text-xl font-semibold text-ink">{t("exceptionQueue")}</Dialog.Title>
                    <Dialog.Description className="mt-2 text-sm text-muted">{t("exceptionDescription")}</Dialog.Description>
                    <div className="mt-5 space-y-2">
                      {delayedShipments.map((shipment) => (
                        <button key={shipment.id} type="button" onClick={() => openShipment(shipment)} className="min-h-14 w-full rounded-lg border border-line p-3 text-start text-sm">
                          <bdi dir="ltr" className="font-semibold text-brand">{shipment.id}</bdi>
                          <span className="ms-2 text-muted">{grid(shipment.status)}</span>
                        </button>
                      ))}
                    </div>
                    <Dialog.Close asChild>
                      <button type="button" className="mt-5 min-h-11 rounded-lg border border-line px-4">{t("close")}</button>
                    </Dialog.Close>
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
            </Card>
          </ErrorBoundary>
        </section>

        <section aria-labelledby="shipment-grid-heading">
          <h2 id="shipment-grid-heading" className="mb-3 text-lg font-semibold text-ink">
            {t("recentShipments")}
          </h2>
          <ErrorBoundary
            title={workflow("gridUnavailable")}
            description={workflow("sectionFailure")}
            retryLabel={workflow("retry")}
            onRetry={() => void query.refetch()}
          >
            {query.isPending ? (
              <SectionLoading label={workflow("loadingShipments")} variant="grid" />
            ) : query.isError && !query.data ? (
              <div role="alert" className="rounded-xl border border-danger/40 bg-surface p-6">
                <p className="text-sm text-ink">{workflow("loadFailed")}</p>
                <button type="button" onClick={() => void query.refetch()} className="mt-3 min-h-11 underline">
                  {workflow("retry")}
                </button>
              </div>
            ) : (
              <ShipmentGrid
                shipments={shipments}
                selectedId={selectedShipmentId}
                onSelect={openShipment}
                emptyLabel={workflow("noShipmentsMatch")}
              />
            )}
          </ErrorBoundary>
        </section>
      </div>
      <ShipmentDetailDrawer
        key={selectedShipment?.id ?? "no-shipment"}
        shipment={selectedShipment}
        open={drawerOpen}
        canResolve={role !== "viewer"}
        onOpenChange={setDrawerOpen}
        onMutationAnnouncement={setLiveAnnouncement}
      />
    </AppShell>
  );
}
