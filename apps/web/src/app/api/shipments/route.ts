import { NextResponse } from "next/server";
import { environment } from "../../../lib/env";
import { listShipments, updateShipment } from "../../../features/shipments/data/shipment-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (Math.random() < environment.MOCK_API_FAILURE_RATE) {
    return NextResponse.json(
      { error: "simulated_service_unavailable" },
      { status: 503, headers: { "Retry-After": "1", "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { shipments: listShipments(), updatedAt: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_json" },
      { status: 400 },
    );
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("id" in payload) ||
    typeof payload.id !== "string" ||
    !("update" in payload)
  ) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  if (Math.random() < environment.MOCK_API_FAILURE_RATE) {
    return NextResponse.json(
      { error: "simulated_service_unavailable" },
      { status: 503, headers: { "Retry-After": "1" } },
    );
  }

  const result = updateShipment(payload.id, payload.update);
  if (!result.ok) {
    const status =
      result.reason === "not_found"
        ? 404
        : result.reason === "conflict"
          ? 409
          : 422;
    return NextResponse.json({ error: result.reason }, { status });
  }

  return NextResponse.json({ shipment: result.shipment });
}
