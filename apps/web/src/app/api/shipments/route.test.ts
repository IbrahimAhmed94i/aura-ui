import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { GET, PATCH } from "./route";
import { resetShipmentStoreForTests } from "../../../features/shipments/data/shipment-store";
import { generateShipments } from "../../../features/shipments/data/generate-shipments";

const shipment = {
  ...generateShipments(1)[0],
  id: "AUR-API-1",
  status: "on_track" as const,
  revision: 1,
};

function patch(payload: unknown) {
  return PATCH(
    new Request("http://localhost/api/shipments", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );
}

describe("shipments route handlers", () => {
  beforeEach(() => {
    resetShipmentStoreForTests([shipment]);
    vi.spyOn(Math, "random").mockReturnValue(0.99);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns the shipment collection and disables caching", async () => {
    const response = await GET();
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(body.shipments).toHaveLength(1);
  });

  it("simulates configured API failures on reads", async () => {
    vi.mocked(Math.random).mockReturnValue(0);
    const response = await GET();
    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("1");
  });

  it("rejects malformed JSON", async () => {
    const response = await PATCH(
      new Request("http://localhost/api/shipments", { method: "PATCH", body: "{" }),
    );
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "invalid_json" });
  });

  it("rejects malformed update envelopes", async () => {
    const response = await patch({ update: {} });
    expect(response.status).toBe(400);
  });

  it("simulates configured API failures on writes", async () => {
    vi.mocked(Math.random).mockReturnValue(0);
    const response = await patch({
      id: shipment.id,
      update: { assignee: "A. Operator", expectedRevision: 1 },
    });
    expect(response.status).toBe(503);
  });

  it("persists a valid update and returns the revised record", async () => {
    const response = await patch({
      id: shipment.id,
      update: { assignee: "A. Operator", expectedRevision: 1 },
    });
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.shipment).toMatchObject({
      id: shipment.id,
      assignee: "A. Operator",
      revision: 2,
    });
  });

  it("maps stale revision conflicts to HTTP 409", async () => {
    const response = await patch({
      id: shipment.id,
      update: { assignee: "A. Operator", expectedRevision: 4 },
    });
    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toEqual({ error: "conflict" });
  });

  it("maps missing shipment IDs to HTTP 404", async () => {
    const response = await patch({
      id: "missing",
      update: { assignee: "A. Operator", expectedRevision: 1 },
    });
    expect(response.status).toBe(404);
  });

  it("maps invalid updates to HTTP 422", async () => {
    const response = await patch({
      id: shipment.id,
      update: { expectedRevision: 1 },
    });
    expect(response.status).toBe(422);
  });
});
