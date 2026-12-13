"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import type { Shipment } from "../types";

const hubs: Record<string, [number, number]> = {
  Dubai: [25.2048, 55.2708],
  Riyadh: [24.7136, 46.6753],
  Jeddah: [21.4858, 39.1925],
  Doha: [25.2854, 51.5310],
  Cairo: [30.0444, 31.2357],
  Muscat: [23.5880, 58.3829],
  Amman: [31.9539, 35.9106],
  "Kuwait City": [29.3759, 47.9774],
};

function MapDirection({ direction }: { direction: "ltr" | "rtl" }) {
  const map = useMap();
  useEffect(() => {
    map.getContainer().setAttribute("dir", direction);
  }, [direction, map]);
  return null;
}

export interface LogisticsMapProps {
  shipments: Shipment[];
  selectedId: string | null;
  selectedHub: string | null;
  onSelect: (shipment: Shipment) => void;
  onHubChange: (hub: string | null) => void;
}

function MapControls() {
  const map = useMap();
  const t = useTranslations("map");
  const [container, setContainer] = useState<HTMLElement | null>(null);

  useEffect(() => setContainer(map.getContainer()), [map]);
  if (!container) return null;

  return createPortal(
    <div className="aura-map-controls" role="group" aria-label={t("mapControls")}>
      <button type="button" onClick={() => map.zoomIn()} aria-label={t("zoomIn")}>+</button>
      <button type="button" onClick={() => map.zoomOut()} aria-label={t("zoomOut")}>−</button>
      <button type="button" onClick={() => map.setView([24.7, 47.0], 5)} aria-label={t("resetMap")}>⌂</button>
    </div>,
    container,
  );
}

export function LogisticsMap({ shipments, selectedId, selectedHub, onSelect }: LogisticsMapProps) {
  const locale = useLocale();
  const t = useTranslations("map");
  const statusLabel = useTranslations("grid");
  const { resolvedTheme } = useTheme();
  const direction = locale === "ar" ? "rtl" : "ltr";
  const routes = useMemo(() => shipments.slice(0, 220), [shipments]);
  const selected = routes.find((shipment) => shipment.id === selectedId) ?? null;
  const markerIcon = useMemo(
    () =>
      L.divIcon({
        className: "aura-map-marker",
        html: '<span aria-hidden="true"></span>',
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      }),
    [],
  );

  return (
    <div className="relative">
      <div
        role="region"
        aria-label={t("title")}
        className="h-[440px] overflow-hidden rounded-xl border border-line"
      >
        <MapContainer
          center={[24.7, 47.0]}
          zoom={5}
          zoomControl={false}
          scrollWheelZoom={false}
          keyboard
          keyboardPanDelta={60}
          className="h-full w-full"
        >
          <MapDirection direction={direction} />
          <MapControls />
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url={
              process.env.NEXT_PUBLIC_TILE_URL ??
              (resolvedTheme === "dark"
                ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png")
            }
          />
          <MarkerClusterGroup chunkedLoading keyboard>
            {routes.map((shipment) => {
              const destination = hubs[shipment.destination];
              if (!destination) return null;
              return (
                <Marker
                  key={shipment.id}
                  position={destination}
                  icon={markerIcon}
                  eventHandlers={{ click: () => onSelect(shipment) }}
                  title={t("routeDescription", {
                    origin: t(shipment.origin.toLocaleLowerCase().replaceAll(" ", "")),
                    destination: t(shipment.destination.toLocaleLowerCase().replaceAll(" ", "")),
                    route: shipment.route,
                    status: statusLabel(shipment.status),
                  })}
                  alt={`${shipment.id} — ${shipment.destination}`}
                >
                  <Popup>
                    <span dir={direction}>
                      <bdi dir="ltr">{shipment.id}</bdi> · {t(shipment.destination.toLocaleLowerCase().replaceAll(" ", ""))}
                    </span>
                  </Popup>
                </Marker>
              );
            })}
          </MarkerClusterGroup>
          {routes.map((shipment) => {
            const origin = hubs[shipment.origin];
            const destination = hubs[shipment.destination];
            if (!origin || !destination) return null;
            const active = shipment.id === selectedId;
            return (
              <Polyline
                key={shipment.id}
                positions={[origin, destination]}
                pathOptions={{
                  color: active
                    ? "var(--color-brand)"
                    : shipment.status === "delayed"
                      ? "var(--color-danger)"
                      : "var(--color-success)",
                  weight: active ? 5 : 2,
                  opacity: active ? 1 : 0.34,
                }}
                eventHandlers={{ click: () => onSelect(shipment) }}
              />
            );
          })}
          {Object.entries(hubs).map(([name, position]) => (
            selectedHub && selectedHub !== name ? null : (
            <Marker
              key={name}
              position={position}
              icon={markerIcon}
              eventHandlers={{
                add: (event) =>
                  event.target.getElement()?.setAttribute(
                    "aria-label",
                    t(name.toLocaleLowerCase().replaceAll(" ", "")),
                  ),
              }}
            >
              <Popup>
                <span dir={direction}>
                  {t(name.toLocaleLowerCase().replaceAll(" ", ""))}
                </span>
              </Popup>
            </Marker>
            )
          ))}
        </MapContainer>
      </div>
      <div className="mt-3 rounded-lg border border-line bg-surface p-3">
        {selected ? (
          <p className="text-sm text-ink" aria-live="polite">
            <bdi dir="ltr" className="font-semibold">{selected.id}</bdi>
            {" — "}
            {t(selected.origin.toLocaleLowerCase().replaceAll(" ", ""))} →{" "}
            {t(selected.destination.toLocaleLowerCase().replaceAll(" ", ""))}
          </p>
        ) : (
          <p className="text-sm text-muted">{t("selectRoute")}</p>
        )}
        <p id="map-summary" className="sr-only">
          {t("accessibleSummary", { count: routes.length })}
        </p>
      </div>
    </div>
  );
}
