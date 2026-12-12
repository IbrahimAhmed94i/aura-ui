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
}
