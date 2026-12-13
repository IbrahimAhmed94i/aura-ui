import { z } from "zod";

const environmentSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url(),
  MOCK_API_FAILURE_RATE: z.coerce.number().min(0).max(1).default(0.1),
  NEXT_PUBLIC_ANALYTICS_ID: z.string().optional(),
  NEXT_PUBLIC_TILE_URL: z.string().url().optional(),
  SHIPMENT_STREAM_INTERVAL_MS: z.coerce.number().int().min(5_000).max(300_000).default(15_000),
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL;
if (process.env.NODE_ENV === "production" && !appUrl) {
  throw new Error("NEXT_PUBLIC_APP_URL must be set in production");
}

export const environment = environmentSchema.parse({
  NEXT_PUBLIC_APP_URL: appUrl ?? "http://localhost:3000",
  MOCK_API_FAILURE_RATE: process.env.MOCK_API_FAILURE_RATE,
  NEXT_PUBLIC_ANALYTICS_ID: process.env.NEXT_PUBLIC_ANALYTICS_ID,
  NEXT_PUBLIC_TILE_URL: process.env.NEXT_PUBLIC_TILE_URL,
  SHIPMENT_STREAM_INTERVAL_MS: process.env.SHIPMENT_STREAM_INTERVAL_MS,
});
