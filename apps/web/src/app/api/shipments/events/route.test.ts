import { afterEach, describe, expect, it } from "vitest";
import { GET } from "./route";
import { resetShipmentStoreForTests } from "../../../../features/shipments/data/shipment-store";

describe("shipment event stream route", () => {
  afterEach(() => resetShipmentStoreForTests());

  it("returns an uncached SSE stream and announces its connection", async () => {
    const response = await GET(new Request("http://localhost/api/shipments/events"));
    expect(response.headers.get("Content-Type")).toBe("text/event-stream");
    expect(response.headers.get("Cache-Control")).toBe("no-cache, no-transform");
    const reader = response.body?.getReader();
    expect(reader).toBeDefined();
    const firstChunk = await reader?.read();
    expect(new TextDecoder().decode(firstChunk?.value)).toContain('event: connected\ndata: {"connected":true}');
    await reader?.cancel();
  });
});
