"use client";

import { useState } from "react";
import { useShipmentEvents } from "./use-shipments";
import type { ShipmentLiveEvent } from "../types";

export function useLiveShipments(onEvent: (event: ShipmentLiveEvent) => void) {
  const [connected, setConnected] = useState(false);

  useShipmentEvents({
    onEvent,
    onConnectionChange: setConnected,
  });

  return connected;
}
