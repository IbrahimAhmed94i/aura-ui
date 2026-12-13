import type { Shipment, ShipmentStatus, TransportMode } from "../types";

const origins = ["Dubai", "Riyadh", "Jeddah", "Doha", "Cairo", "Muscat"];
const destinations = [
  "Dubai",
  "Riyadh",
  "Jeddah",
  "Doha",
  "Cairo",
  "Muscat",
  "Amman",
  "Kuwait City",
];
const carriers = ["AeroLine", "Gulf Cargo", "RedSea Logistics", "NorthStar", "Atlas Freight"];
const modes: TransportMode[] = ["Air", "Sea", "Road", "Rail"];
const warehouses = ["DXB-Hub", "RUH-01", "JED-04", "DOH-Cargo", "CAI-02", "MCT-03"];

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function generateShipments(count = 10_000): Shipment[] {
  const random = seededRandom(24791);
  const baseTime = Date.UTC(2026, 11, 12, 12, 0, 0);

  return Array.from({ length: count }, (_, index) => {
    const roll = random();
    const status: ShipmentStatus =
      roll < 0.58
        ? "on_track"
        : roll < 0.72
          ? "in_transit"
          : roll < 0.84
            ? "delayed"
            : roll < 0.94
              ? "at_customs"
              : "delivered";

    const origin = origins[Math.floor(random() * origins.length)];
    let destination = destinations[Math.floor(random() * destinations.length)];
    if (destination === origin) {
      destination = destinations[(destinations.indexOf(destination) + 1) % destinations.length];
    }

    const progress =
      status === "delivered"
        ? 100
        : status === "at_customs"
          ? 82
          : status === "delayed"
            ? 68 + Math.floor(random() * 18)
            : 20 + Math.floor(random() * 70);

    const delayHours =
      status === "delayed"
        ? 2 + Math.floor(random() * 48)
        : status === "at_customs"
          ? Math.floor(random() * 12)
          : 0;

    return {
      id: `AUR-${24891 + index}`,
      origin,
      destination,
      carrier: carriers[Math.floor(random() * carriers.length)],
      mode: modes[Math.floor(random() * modes.length)],
      status,
      priority:
        random() > 0.82 ? "Critical" : random() > 0.58 ? "Priority" : "Standard",
      progress,
      eta: new Date(baseTime + (index % 240) * 3_600_000).toISOString(),
      route: `${origin.slice(0, 3).toUpperCase()}-${destination.slice(0, 3).toUpperCase()}-${String((index % 38) + 1).padStart(2, "0")}`,
      warehouse: warehouses[Math.floor(random() * warehouses.length)],
      delayHours,
      updatedAt: new Date(baseTime - Math.floor(random() * 7_200_000)).toISOString(),
      assignee: null,
      revision: 1,
      events: [
        {
          id: `EVT-${index}-CREATED`,
          kind: "created",
          messageKey: "shipmentCreated",
          timestamp: new Date(baseTime - 86_400_000 - index * 1000).toISOString(),
          actorKey: "system",
        },
      ],
    };
  });
}
