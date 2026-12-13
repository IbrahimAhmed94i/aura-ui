import { afterEach, describe, expect, it } from "vitest";
import { generateShipments } from "./generate-shipments";
import {
  applyLiveEvent,
  createLiveEvent,
  getShipment,
  listShipments,
  resetShipmentStoreForTests,
  updateShipment,
} from "./shipment-store";
import type { Shipment } from "../types";

const fixture = (overrides: Partial<Shipment> = {}): Shipment => ({
  ...generateShipments(1)[0],
  id: "AUR-TEST-1",
  status: "delayed",
  revision: 1,
  ...overrides,
});

afterEach(() => resetShipmentStoreForTests());

describe("shipment store", () => {
  it("returns a fresh collection array without mutating the store", () => {
    const shipment = fixture();
    resetShipmentStoreForTests([shipment]);
    const results = listShipments();
    results.pop();
    expect(listShipments()).toHaveLength(1);
    expect(getShipment(shipment.id)).toEqual(shipment);
  });

  it("updates requested fields, increments revision, and records an audit event", () => {
    const shipment = fixture();
    resetShipmentStoreForTests([shipment]);
    const result = updateShipment(shipment.id, {
      status: "on_track",
      assignee: "A. Operator",
      expectedRevision: 1,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.shipment.status).toBe("on_track");
    expect(result.shipment.assignee).toBe("A. Operator");
    expect(result.shipment.revision).toBe(2);
    expect(result.shipment.events.slice(-2).map((event) => event.messageKey)).toEqual([
      "statusChanged",
      "assigneeChanged",
    ]);
  });

  it("preserves fields omitted from an update", () => {
    const shipment = fixture({ assignee: "Existing owner" });
    resetShipmentStoreForTests([shipment]);
    const result = updateShipment(shipment.id, {
      eta: "2026-12-16T08:30:00.000Z",
      expectedRevision: 1,
    });
    expect(result.ok && result.shipment.assignee).toBe("Existing owner");
    expect(result.ok && result.shipment.status).toBe("delayed");
  });

  it("allows an explicit null assignee", () => {
    resetShipmentStoreForTests([fixture({ assignee: "Existing owner" })]);
    const result = updateShipment("AUR-TEST-1", {
      assignee: null,
      expectedRevision: 1,
    });
    expect(result.ok && result.shipment.assignee).toBeNull();
  });

  it("rejects stale revisions without mutating stored data", () => {
    const shipment = fixture();
    resetShipmentStoreForTests([shipment]);
    const result = updateShipment(shipment.id, {
      status: "on_track",
      expectedRevision: 2,
    });
    expect(result).toEqual({ ok: false, reason: "conflict" });
    expect(getShipment(shipment.id)).toEqual(shipment);
  });

  it("returns not-found for unknown IDs", () => {
    resetShipmentStoreForTests([]);
    expect(updateShipment("missing", { eta: "2026-12-16T08:30:00.000Z", expectedRevision: 1 }))
      .toEqual({ ok: false, reason: "not_found" });
  });

  it("rejects invalid update shapes", () => {
    resetShipmentStoreForTests([fixture()]);
    expect(updateShipment("AUR-TEST-1", { expectedRevision: 1 })).toEqual({
      ok: false,
      reason: "invalid_input",
    });
  });

  it("does not permit direct delivery from delayed status", () => {
    resetShipmentStoreForTests([fixture()]);
    expect(updateShipment("AUR-TEST-1", { status: "delivered", expectedRevision: 1 }))
      .toEqual({ ok: false, reason: "invalid_transition" });
  });

  it("returns no live event when every shipment is delivered", () => {
    resetShipmentStoreForTests([fixture({ status: "delivered" })]);
    expect(createLiveEvent()).toBeNull();
  });

  it("applies a live event and records carrier-feed history", () => {
    const shipment = fixture();
    resetShipmentStoreForTests([shipment]);
    const event = {
      shipmentId: shipment.id,
      status: "on_track" as const,
      progress: 75,
      updatedAt: "2026-12-16T08:30:00.000Z",
      eventId: "LIVE-1",
    };
    const updated = applyLiveEvent(event);
    expect(updated?.status).toBe("on_track");
    expect(updated?.revision).toBe(2);
    expect(updated?.events.at(-1)).toMatchObject({
      id: "LIVE-1",
      actorKey: "carrierFeed",
      messageKey: "liveUpdate",
    });
  });

  it("ignores live events for unknown shipments", () => {
    resetShipmentStoreForTests([]);
    expect(
      applyLiveEvent({
        shipmentId: "missing",
        status: "on_track",
        progress: 1,
        updatedAt: "2026-12-16T08:30:00.000Z",
        eventId: "LIVE-1",
      }),
    ).toBeUndefined();
  });
});
