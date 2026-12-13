"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useShipments } from "../hooks/use-shipments";
import { ShipmentDetailDrawer } from "./shipment-detail-drawer";
import { ShipmentGrid } from "./shipment-grid";

export function ShipmentsWorkspace() {
  const workflow = useTranslations("workflow");
  const query = useShipments();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const shipments = query.data?.shipments ?? [];
  const selected = shipments.find((item) => item.id === selectedId) ?? null;

  if (query.isPending) return <p role="status" className="text-muted">{workflow("loadingShipments")}</p>;
  if (query.isError && !query.data) return <p role="alert" className="text-ink">{workflow("loadFailed")}</p>;

  return (
    <>
      <p className="sr-only" aria-live="polite">{announcement}</p>
      <ShipmentGrid
        shipments={shipments}
        selectedId={selectedId}
        onSelect={(item) => { setSelectedId(item.id); setOpen(true); }}
        emptyLabel={workflow("noShipmentsMatch")}
      />
      <ShipmentDetailDrawer
        key={selected?.id ?? "none"}
        shipment={selected}
        open={open}
        canResolve
        onOpenChange={setOpen}
        onMutationAnnouncement={setAnnouncement}
      />
    </>
  );
}
