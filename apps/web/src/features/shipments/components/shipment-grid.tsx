"use client";

import { Badge, Card } from "@aura/ui";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";
import type { Shipment, ShipmentStatus } from "../types";

interface ShipmentGridProps {
  shipments: Shipment[];
  selectedId?: string | null;
  onSelect?: (shipment: Shipment) => void;
  emptyLabel: string;
}

const statusTones: Record<ShipmentStatus, "success" | "warning" | "danger" | "neutral"> = {
  on_track: "success",
  in_transit: "neutral",
  delayed: "danger",
  at_customs: "warning",
  delivered: "success",
};

export function ShipmentGrid({ shipments, selectedId, onSelect, emptyLabel }: ShipmentGridProps) {
  const locale = useLocale();
  const t = useTranslations("grid");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | ShipmentStatus>("all");
  const scrollRef = useRef<HTMLDivElement>(null);
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }),
    [locale],
  );
  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(locale),
    [locale],
  );

  const filteredShipments = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase(locale);
    return shipments.filter((shipment) => {
      if (status !== "all" && shipment.status !== status) return false;
      if (!normalizedSearch) return true;
      return [
        shipment.id,
        shipment.origin,
        shipment.destination,
        shipment.carrier,
        shipment.route,
        shipment.warehouse,
      ].some((value) => value.toLocaleLowerCase(locale).includes(normalizedSearch));
    });
  }, [locale, search, shipments, status]);

  const columns = useMemo<ColumnDef<Shipment>[]>(
    () => [
      {
        accessorKey: "id",
        header: t("shipment"),
        size: 150,
        cell: ({ row }) => (
          <bdi dir="ltr" className="font-semibold text-brand">{row.original.id}</bdi>
        ),
      },
      {
        accessorKey: "route",
        header: t("route"),
        size: 180,
        cell: ({ getValue }) => <bdi dir="ltr">{String(getValue())}</bdi>,
      },
      {
        accessorKey: "destination",
        header: t("destination"),
        size: 150,
      },
      {
        accessorKey: "carrier",
        header: t("carrier"),
        size: 150,
      },
      {
        accessorKey: "status",
        header: t("status"),
        size: 140,
        cell: ({ row }) => (
          <Badge tone={statusTones[row.original.status]}>
            {t(row.original.status)}
          </Badge>
        ),
      },
      {
        accessorKey: "progress",
        header: t("progress"),
        size: 170,
        cell: ({ getValue }) => {
          const progress = Number(getValue());
          return (
            <div className="flex items-center gap-2">
              <div
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"
                role="progressbar"
                aria-label={t("progress")}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <bdi dir="ltr" className="w-8 text-xs text-muted">
                {numberFormatter.format(progress)}%
              </bdi>
            </div>
          );
        },
      },
      {
        accessorKey: "eta",
        header: t("eta"),
        size: 190,
        cell: ({ getValue }) => (
          <bdi dir="ltr">{dateFormatter.format(new Date(String(getValue())))}</bdi>
        ),
      },
    ],
    [dateFormatter, numberFormatter, t],
  );

  const table = useReactTable({
    data: filteredShipments,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const rows = table.getRowModel().rows;
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 56,
    overscan: 8,
  });

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">{t("search")}</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("search")}
            className="h-10 w-full rounded-lg border border-line bg-canvas ps-3 pe-3 text-sm text-ink placeholder:text-muted"
          />
        </label>
        <div
          role="group"
          aria-label={t("filterStatus")}
          className="flex flex-wrap items-center gap-1"
        >
          {(["all", "on_track", "in_transit", "delayed", "at_customs", "delivered"] as const).map(
            (filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={status === filter}
                onClick={() => setStatus(filter)}
                className={`min-h-9 rounded-lg px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                  status === filter
                    ? "bg-brand text-canvas"
                    : "text-muted hover:bg-canvas hover:text-ink"
                }`}
              >
                {filter === "all" ? t("allStatuses") : t(filter)}
              </button>
            ),
          )}
        </div>
        <p className="text-xs text-muted" aria-live="polite">
          {numberFormatter.format(rows.length)} {t("results")}
        </p>
      </div>

      <div
        ref={scrollRef}
        role="region"
        aria-label={t("shipmentTable")}
        tabIndex={0}
        className="relative h-[520px] overflow-auto"
      >
        <table className="w-full min-w-[1040px] border-separate border-spacing-0 text-start text-sm">
          <thead className="sticky top-0 z-10 bg-canvas">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={
                      header.column.getIsSorted() === "asc"
                        ? "ascending"
                        : header.column.getIsSorted() === "desc"
                          ? "descending"
                          : "none"
                    }
                    className="h-11 border-b border-line px-4 text-start text-xs font-medium uppercase tracking-wide text-muted"
                  >
                    {header.column.getCanSort() ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="flex items-center gap-2"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <span aria-hidden="true">
                          {header.column.getIsSorted() === "asc"
                            ? "▲"
                            : header.column.getIsSorted() === "desc"
                              ? "▼"
                              : "↕"}
                        </span>
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="relative" style={{ height: rowVirtualizer.getTotalSize() }}>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-8 text-center text-sm text-muted">
                  {emptyLabel}
                </td>
              </tr>
            ) : rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const row = rows[virtualRow.index];
              return (
                <tr
                  key={row.id}
                  onClick={() => onSelect?.(row.original)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelect?.(row.original);
                    }
                  }}
                  tabIndex={onSelect ? 0 : undefined}
                  aria-selected={selectedId ? row.original.id === selectedId : undefined}
                  className={`absolute inset-inline-0 h-14 cursor-pointer hover:bg-canvas/70 ${
                    selectedId === row.original.id ? "bg-brand/10" : ""
                  }`}
                  style={{ transform: `translateY(${virtualRow.start}px)`, width: "100%" }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="px-4 text-ink"
                      style={{ width: cell.column.getSize(), minWidth: cell.column.getSize() }}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
