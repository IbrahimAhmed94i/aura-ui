export type ShipmentStatus =
  | "on_track"
  | "in_transit"
  | "delayed"
  | "at_customs"
  | "delivered";

export type TransportMode = "Air" | "Sea" | "Road" | "Rail";

export interface Shipment {
  id: string;
  origin: string;
  destination: string;
  carrier: string;
  mode: TransportMode;
  status: ShipmentStatus;
  priority: "Standard" | "Priority" | "Critical";
  progress: number;
  eta: string;
  route: string;
  warehouse: string;
  delayHours: number;
  updatedAt: string;
  assignee: string | null;
  revision: number;
  events: ShipmentEvent[];
}

export interface ShipmentEvent {
  id: string;
  kind: "created" | "status" | "eta" | "assigned" | "live";
  messageKey: "shipmentCreated" | "statusChanged" | "etaChanged" | "assigneeChanged" | "liveUpdate";
  timestamp: string;
  actorKey: "system" | "currentOperator" | "carrierFeed";
}

export interface ShipmentUpdate {
  status?: ShipmentStatus;
  eta?: string;
  assignee?: string | null;
  expectedRevision: number;
}

export interface ShipmentLiveEvent {
  shipmentId: string;
  status: ShipmentStatus;
  progress: number;
  updatedAt: string;
  eventId: string;
}
