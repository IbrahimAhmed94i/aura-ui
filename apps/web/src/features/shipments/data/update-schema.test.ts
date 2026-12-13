import { describe, expect, it } from "vitest";
import {
  isAllowedStatusTransition,
  shipmentStatuses,
  shipmentUpdateSchema,
} from "./update-schema";

const validUpdate = {
  expectedRevision: 1,
  eta: "2026-12-15T12:00:00.000Z",
};

describe("shipmentUpdateSchema", () => {
  it("accepts each supported status", () => {
    for (const status of shipmentStatuses) {
      expect(shipmentUpdateSchema.safeParse({ expectedRevision: 1, status }).success).toBe(true);
    }
  });

  it.each([
    ["missing expected revision", { eta: validUpdate.eta }],
    ["zero revision", { ...validUpdate, expectedRevision: 0 }],
    ["fractional revision", { ...validUpdate, expectedRevision: 1.5 }],
    ["invalid status", { expectedRevision: 1, status: "lost" }],
    ["invalid date", { expectedRevision: 1, eta: "tomorrow" }],
    ["empty assignee", { expectedRevision: 1, assignee: "   " }],
    ["long assignee", { expectedRevision: 1, assignee: "a".repeat(81) }],
    ["empty patch", { expectedRevision: 1 }],
    ["unexpected field", { ...validUpdate, admin: true }],
  ])("rejects %s", (_label, input) => {
    expect(shipmentUpdateSchema.safeParse(input).success).toBe(false);
  });

  it("allows a null assignee to unassign a shipment", () => {
    expect(shipmentUpdateSchema.safeParse({ expectedRevision: 1, assignee: null }).success).toBe(true);
  });
});

describe("isAllowedStatusTransition", () => {
  it.each(shipmentStatuses.filter((status) => status !== "delivered"))(
    "allows a shipment to remain %s",
    (status) => {
      expect(isAllowedStatusTransition(status, status)).toBe(true);
    },
  );

  it("allows delivery from in-transit and on-track states", () => {
    expect(isAllowedStatusTransition("in_transit", "delivered")).toBe(true);
    expect(isAllowedStatusTransition("on_track", "delivered")).toBe(true);
  });

  it("does not allow reopening a delivered shipment", () => {
    for (const next of shipmentStatuses) {
      expect(isAllowedStatusTransition("delivered", next)).toBe(next === "delivered");
    }
  });

  it("does not allow delivery directly from a delayed or customs hold", () => {
    expect(isAllowedStatusTransition("delayed", "delivered")).toBe(false);
    expect(isAllowedStatusTransition("at_customs", "delivered")).toBe(false);
  });
});
