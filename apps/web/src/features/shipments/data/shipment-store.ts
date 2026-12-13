import { generateShipments } from "./generate-shipments";
import {
  isAllowedStatusTransition,
  shipmentUpdateSchema,
} from "./update-schema";
import type { Shipment, ShipmentLiveEvent, ShipmentUpdate } from "../types";

interface Store {
  shipments: Map<string, Shipment>;
  sequence: number;
}

const globalStore = globalThis as typeof globalThis & {
  __auraShipmentStore?: Store;
};

function getStore(): Store {
  if (!globalStore.__auraShipmentStore) {
    globalStore.__auraShipmentStore = {
      shipments: new Map(generateShipments().map((shipment) => [shipment.id, shipment])),
      sequence: 0,
    };
  }
  return globalStore.__auraShipmentStore;
}

export function listShipments() {
  return [...getStore().shipments.values()];
}

export function getShipment(id: string) {
  return getStore().shipments.get(id);
}

export type UpdateResult =
  | { ok: true; shipment: Shipment }
  | { ok: false; reason: "not_found" | "conflict" | "invalid_transition" | "invalid_input" };

export function updateShipment(id: string, input: unknown): UpdateResult {
  const parsed = shipmentUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid_input" };

  const current = getShipment(id);
  if (!current) return { ok: false, reason: "not_found" };
  if (current.revision !== parsed.data.expectedRevision) {
    return { ok: false, reason: "conflict" };
  }
  if (
    parsed.data.status &&
    !isAllowedStatusTransition(current.status, parsed.data.status)
  ) {
    return { ok: false, reason: "invalid_transition" };
  }

  const now = new Date().toISOString();
  const fields: Array<"status" | "eta" | "assigned"> = [];
  if (parsed.data.status && parsed.data.status !== current.status) fields.push("status");
  if (parsed.data.eta && parsed.data.eta !== current.eta) fields.push("eta");
  if (
    parsed.data.assignee !== undefined &&
    parsed.data.assignee !== current.assignee
  ) {
    fields.push("assigned");
  }
  const updated: Shipment = {
    ...current,
    status: parsed.data.status ?? current.status,
    eta: parsed.data.eta ?? current.eta,
    assignee:
      parsed.data.assignee === undefined ? current.assignee : parsed.data.assignee,
    updatedAt: now,
    revision: current.revision + 1,
    events: [
      ...current.events,
      ...fields.map((field, index) => ({
        id: `EVT-${current.id}-${current.revision}-${index}`,
        kind: field === "assigned" ? "assigned" as const : field,
        messageKey:
          field === "status"
            ? "statusChanged" as const
            : field === "eta"
              ? "etaChanged" as const
              : "assigneeChanged" as const,
        timestamp: now,
        actorKey: "currentOperator" as const,
      })),
    ],
  };
  getStore().shipments.set(id, updated);
  return { ok: true, shipment: updated };
}

export function createLiveEvent(): ShipmentLiveEvent | null {
  const store = getStore();
  const shipment = [...store.shipments.values()].find((item) => item.status !== "delivered");
  if (!shipment) return null;

  store.sequence += 1;
  const nextStatus =
    shipment.status === "delayed" ? "on_track" : shipment.status === "on_track" ? "delayed" : "in_transit";
  return {
    shipmentId: shipment.id,
    status: nextStatus,
    progress: Math.min(99, shipment.progress + 1),
    updatedAt: new Date().toISOString(),
    eventId: `LIVE-${store.sequence}`,
  };
}

export function applyLiveEvent(event: ShipmentLiveEvent): Shipment | undefined {
  const current = getShipment(event.shipmentId);
  if (!current) return undefined;
  const updated: Shipment = {
    ...current,
    status: event.status,
    progress: event.progress,
    updatedAt: event.updatedAt,
    revision: current.revision + 1,
    events: [
      ...current.events,
      {
        id: event.eventId,
        kind: "live",
        messageKey: "liveUpdate",
        timestamp: event.updatedAt,
        actorKey: "carrierFeed",
      },
    ],
  };
  getStore().shipments.set(updated.id, updated);
  return updated;
}

export function resetShipmentStoreForTests(shipments?: Shipment[]) {
  globalStore.__auraShipmentStore = {
    shipments: new Map(
      (shipments ?? generateShipments()).map((shipment) => [shipment.id, shipment]),
    ),
    sequence: 0,
  };
}

export function validateShipmentUpdate(input: unknown) {
  return shipmentUpdateSchema.safeParse(input);
}

export type { ShipmentUpdate };
