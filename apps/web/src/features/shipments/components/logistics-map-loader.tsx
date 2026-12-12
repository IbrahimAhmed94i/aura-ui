"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { LogisticsMapProps } from "./logistics-map";

const InteractiveMap = dynamic<LogisticsMapProps>(
  () => import("./logistics-map").then((module) => module.LogisticsMap),
  {
    ssr: false,
    loading: () => (
      <div
        className="h-[440px] animate-pulse rounded-xl border border-line bg-canvas"
        role="status"
        aria-label="Loading network map"
      />
    ),
  },
);

export function LogisticsMapLoader(props: LogisticsMapProps) {
  const t = useTranslations("map");
  const statusLabel = useTranslations("grid");
  const [isMapOpen, setIsMapOpen] = useState(false);
  const routes = useMemo(
    () => [...new Map(props.shipments.slice(0, 220).map((shipment) => [shipment.route, shipment])).values()],
    [props.shipments],
  );

  return (
    <div>
      {isMapOpen ? (
        <InteractiveMap {...props} />
      ) : (
        <button
          type="button"
          onClick={() => setIsMapOpen(true)}
          className="grid h-[440px] w-full place-items-center rounded-xl border border-dashed border-line bg-canvas text-center hover:bg-surface"
        >
          <span>
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand/10 text-xl text-brand" aria-hidden="true">
              ◉
            </span>
            <span className="mt-3 block text-sm font-medium text-ink">{t("loadInteractiveMap")}</span>
            <span className="mt-1 block text-xs text-muted">{t("accessibleSummary", { count: routes.length })}</span>
          </span>
        </button>
      )}
      <details className="mt-3 rounded-lg border border-line bg-surface p-3">
        <summary className="cursor-pointer text-sm font-medium text-ink">
          {t("textAlternative")}
        </summary>
        <ul className="mt-3 max-h-56 space-y-1 overflow-y-auto">
          {routes.map((shipment) => (
            <li key={shipment.route}>
              <button
                type="button"
                onClick={() => props.onSelect(shipment)}
                aria-pressed={props.selectedId === shipment.id}
                className="w-full rounded-md px-2 py-2 text-start text-sm text-ink hover:bg-canvas focus-visible:outline"
              >
                {t("routeDescription", {
                  origin: t(shipment.origin.toLocaleLowerCase().replaceAll(" ", "")),
                  destination: t(shipment.destination.toLocaleLowerCase().replaceAll(" ", "")),
                  route: shipment.route,
                  status: statusLabel(shipment.status),
                })}
              </button>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
