"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import type { Shipment, ShipmentLiveEvent, ShipmentUpdate } from "../types";

export const shipmentQueryKey = ["shipments"] as const;

interface ShipmentResponse {
  shipments: Shipment[];
  updatedAt: string;
}

async function fetchShipments(signal?: AbortSignal): Promise<ShipmentResponse> {
  const response = await fetch("/api/shipments", { signal });
  if (!response.ok) throw new Error(`Shipment request failed (${response.status})`);
  return response.json() as Promise<ShipmentResponse>;
}

export function useShipments() {
  return useQuery({
    queryKey: shipmentQueryKey,
    queryFn: ({ signal }) => fetchShipments(signal),
    staleTime: 5_000,
    retry: 1,
  });
}

interface UpdateVariables {
  id: string;
  update: ShipmentUpdate;
}

export function useUpdateShipment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, update }: UpdateVariables) => {
      const response = await fetch("/api/shipments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, update }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? `Shipment update failed (${response.status})`);
      }
      return (await response.json()) as { shipment: Shipment };
    },
    onMutate: async ({ id, update }) => {
      await queryClient.cancelQueries({ queryKey: shipmentQueryKey });
      const previous = queryClient.getQueryData<ShipmentResponse>(shipmentQueryKey);
      queryClient.setQueryData<ShipmentResponse>(shipmentQueryKey, (current) => {
        if (!current) return current;
        return {
          ...current,
          shipments: current.shipments.map((shipment) =>
            shipment.id === id
              ? {
                  ...shipment,
                  ...(update.status === undefined ? {} : { status: update.status }),
                  ...(update.eta === undefined ? {} : { eta: update.eta }),
                  ...(update.assignee === undefined ? {} : { assignee: update.assignee }),
                  updatedAt: new Date().toISOString(),
                }
              : shipment,
          ),
        };
      });
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(shipmentQueryKey, context.previous);
      }
    },
    onSuccess: ({ shipment }) => {
      queryClient.setQueryData<ShipmentResponse>(shipmentQueryKey, (current) =>
        current
          ? {
              ...current,
              shipments: current.shipments.map((item) =>
                item.id === shipment.id ? shipment : item,
              ),
            }
          : current,
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: shipmentQueryKey });
    },
  });
}

interface ShipmentEventsOptions {
  onEvent: (event: ShipmentLiveEvent) => void;
  onConnectionChange: (connected: boolean) => void;
}

export function useShipmentEvents({
  onEvent,
  onConnectionChange,
}: ShipmentEventsOptions) {
  const queryClient = useQueryClient();
  const callbackRef = useRef(onEvent);
  const connectionCallbackRef = useRef(onConnectionChange);
  callbackRef.current = onEvent;
  connectionCallbackRef.current = onConnectionChange;

  useEffect(() => {
    const source = new EventSource("/api/shipments/events");
    source.addEventListener("connected", () => connectionCallbackRef.current(true));
    source.onerror = () => connectionCallbackRef.current(false);
    source.addEventListener("shipment", (message) => {
      const event = JSON.parse((message as MessageEvent<string>).data) as ShipmentLiveEvent;
      callbackRef.current(event);
      queryClient.setQueryData<ShipmentResponse>(shipmentQueryKey, (current) => {
        if (!current) return current;
        return {
          ...current,
          updatedAt: event.updatedAt,
          shipments: current.shipments.map((shipment) =>
            shipment.id === event.shipmentId
              ? {
                  ...shipment,
                  status: event.status,
                  progress: event.progress,
                  updatedAt: event.updatedAt,
                  revision: shipment.revision + 1,
                  events: [
                    ...shipment.events,
                    {
                      id: event.eventId,
                      kind: "live",
                      messageKey: "liveUpdate",
                      timestamp: event.updatedAt,
                      actorKey: "carrierFeed",
                    },
                  ],
                }
              : shipment,
          ),
        };
      });
    });
    return () => {
      source.close();
      connectionCallbackRef.current(false);
    };
  }, [queryClient]);
}
