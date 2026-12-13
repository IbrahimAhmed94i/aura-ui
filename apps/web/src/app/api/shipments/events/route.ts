import { applyLiveEvent, createLiveEvent } from "../../../../features/shipments/data/shipment-store";
import { environment } from "../../../../lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const encoder = new TextEncoder();

export async function GET(request: Request) {
  let timer: ReturnType<typeof setInterval> | undefined;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(`event: connected\ndata: {"connected":true}\n\n`));
      timer = setInterval(() => {
        const event = createLiveEvent();
        if (!event) return;
        const shipment = applyLiveEvent(event);
        if (!shipment) return;
        controller.enqueue(
          encoder.encode(`id: ${event.eventId}\nevent: shipment\ndata: ${JSON.stringify(event)}\n\n`),
        );
      }, environment.SHIPMENT_STREAM_INTERVAL_MS);
    },
    cancel() {
      if (timer) clearInterval(timer);
    },
  });

  request.signal.addEventListener(
    "abort",
    () => {
      if (timer) clearInterval(timer);
    },
    { once: true },
  );

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
