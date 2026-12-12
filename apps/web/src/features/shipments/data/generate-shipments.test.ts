import { describe, expect, it } from "vitest";
import { generateShipments } from "./generate-shipments";

describe("generateShipments", () => {
  it("creates exactly 10,000 deterministic records", () => {
    const first = generateShipments();
    const second = generateShipments();

    expect(first).toHaveLength(10_000);
    expect(first).toEqual(second);
  });

  it("creates valid unique shipment IDs and routes", () => {
    const shipments = generateShipments();
    const ids = new Set(shipments.map((shipment) => shipment.id));

    expect(ids.size).toBe(10_000);
    expect(shipments.every((shipment) => shipment.route.includes("-"))).toBe(true);
  });
});
