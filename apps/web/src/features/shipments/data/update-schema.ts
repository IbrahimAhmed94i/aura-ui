import { z } from "zod";

export const shipmentStatuses = [
  "on_track",
  "in_transit",
  "delayed",
  "at_customs",
  "delivered",
] as const;

export const shipmentUpdateSchema = z
  .object({
    status: z.enum(shipmentStatuses).optional(),
    eta: z.string().datetime({ offset: true }).optional(),
    assignee: z.string().trim().min(1).max(80).nullable().optional(),
    expectedRevision: z.number().int().positive(),
  })
  .strict()
  .refine(
    ({ status, eta, assignee }) =>
      status !== undefined || eta !== undefined || assignee !== undefined,
    "At least one shipment field must be updated",
  );

export function isAllowedStatusTransition(
  current: (typeof shipmentStatuses)[number],
  next: (typeof shipmentStatuses)[number],
) {
  if (current === next) return true;
  if (current === "delivered") return false;
  if (next === "delivered") return current === "in_transit" || current === "on_track";
  return true;
}
