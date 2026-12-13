import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { generateShipments } from "../data/generate-shipments";
import { shipmentQueryKey, useUpdateShipment } from "./use-shipments";
import type { Shipment } from "../types";

function makeClient(shipment: Shipment) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  client.setQueryData(shipmentQueryKey, {
    shipments: [shipment],
    updatedAt: shipment.updatedAt,
  });
  return client;
}

function testShipment(): Shipment {
  return {
    ...generateShipments(1)[0],
    id: "AUR-HOOK-1",
    status: "delayed",
    revision: 1,
  };
}

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useUpdateShipment", () => {
  it("applies an optimistic status and restores the exact previous shipment on failure", async () => {
    const shipment = testShipment();
    const client = makeClient(shipment);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(response({ error: "conflict" }, 409));
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(QueryClientProvider, { client }, children);
    const { result } = renderHook(() => useUpdateShipment(), { wrapper });

    await act(async () => {
      await expect(
        result.current.mutateAsync({
          id: shipment.id,
          update: { status: "on_track", expectedRevision: 1 },
        }),
      ).rejects.toThrow("conflict");
    });

    expect(client.getQueryData<{ shipments: Shipment[] }>(shipmentQueryKey)?.shipments[0])
      .toEqual(shipment);
  });

  it("keeps the server revision unchanged while the optimistic request is pending", async () => {
    const shipment = testShipment();
    const client = makeClient(shipment);
    let finishRequest!: (value: Response) => void;
    vi.spyOn(globalThis, "fetch").mockReturnValue(
      new Promise<Response>((resolve) => {
        finishRequest = resolve;
      }),
    );
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(QueryClientProvider, { client }, children);
    const { result } = renderHook(() => useUpdateShipment(), { wrapper });

    act(() => {
      result.current.mutate({
        id: shipment.id,
        update: { status: "on_track", expectedRevision: 1 },
      });
    });

    await waitFor(() => {
      const current = client.getQueryData<{ shipments: Shipment[] }>(shipmentQueryKey)?.shipments[0];
      expect(current?.status).toBe("on_track");
      expect(current?.revision).toBe(1);
      expect("expectedRevision" in (current ?? {})).toBe(false);
    });
    finishRequest(response({ shipment: { ...shipment, status: "on_track", revision: 2 } }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(client.getQueryData<{ shipments: Shipment[] }>(shipmentQueryKey)?.shipments[0]?.revision)
      .toBe(2);
  });

  it("does not fail when no shipment cache exists yet", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValue(response({
      shipment: { ...testShipment(), assignee: "A. Operator", revision: 2 },
    }));
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(QueryClientProvider, { client }, children);
    const { result } = renderHook(() => useUpdateShipment(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({
        id: "AUR-HOOK-1",
        update: { assignee: "A. Operator", expectedRevision: 1 },
      });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(client.getQueryData(shipmentQueryKey)).toBeUndefined();
  });
});
