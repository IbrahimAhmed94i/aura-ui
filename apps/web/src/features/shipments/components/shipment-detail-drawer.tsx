"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useUpdateShipment } from "../hooks/use-shipments";
import type { Shipment, ShipmentStatus } from "../types";

interface ShipmentDetailDrawerProps {
  shipment: Shipment | null;
  open: boolean;
  canResolve: boolean;
  onOpenChange: (open: boolean) => void;
  onMutationAnnouncement: (message: string) => void;
}

function toLocalInputValue(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function ShipmentDetailDrawer({
  shipment,
  open,
  canResolve,
  onOpenChange,
  onMutationAnnouncement,
}: ShipmentDetailDrawerProps) {
  const t = useTranslations("workflow");
  const grid = useTranslations("grid");
  const locale = useLocale();
  const mutation = useUpdateShipment();
  const [status, setStatus] = useState<ShipmentStatus>(shipment?.status ?? "on_track");
  const [eta, setEta] = useState(shipment ? toLocalInputValue(shipment.eta) : "");
  const [assignee, setAssignee] = useState(shipment?.assignee ?? "");

  useEffect(() => {
    if (!open || !shipment) return;
    setStatus(shipment.status);
    setEta(toLocalInputValue(shipment.eta));
    setAssignee(shipment.assignee ?? "");
    mutation.reset();
  }, [open, shipment?.id, mutation.reset]);

  if (!shipment) return null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!shipment || !canResolve) return;
    const parsedEta = new Date(eta);
    if (!eta || Number.isNaN(parsedEta.getTime())) return;
    mutation.mutate({
      id: shipment.id,
      update: {
        status,
        eta: parsedEta.toISOString(),
        assignee: assignee.trim() || null,
        expectedRevision: shipment.revision,
      },
    }, {
      onSuccess: () => {
        onMutationAnnouncement(t("updateSucceeded"));
        onOpenChange(false);
      },
      onError: () => onMutationAnnouncement(t("updateFailed")),
    });
  }

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen);
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
        <Dialog.Content
          aria-describedby="shipment-detail-description"
          className="fixed inset-y-0 end-0 z-50 w-full max-w-xl overflow-y-auto border-s border-line bg-surface p-5 shadow-2xl sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-xl font-semibold text-ink">
                {t("shipmentDetails")}
              </Dialog.Title>
              <Dialog.Description id="shipment-detail-description" className="mt-1 text-sm text-muted">
                <bdi dir="ltr">{shipment.id}</bdi> · {shipment.origin} → {shipment.destination}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label={t("close")}
                className="min-h-11 min-w-11 rounded-lg border border-line text-ink focus-visible:outline"
              >
                ×
              </button>
            </Dialog.Close>
          </div>

          <section aria-labelledby="shipment-timeline-heading" className="mt-6">
            <h3 id="shipment-timeline-heading" className="font-semibold text-ink">
              {t("eventHistory")}
            </h3>
            <ol className="mt-3 space-y-3 border-s-2 border-line ps-4">
              {[...shipment.events].reverse().slice(0, 12).map((item) => (
                <li key={item.id} className="relative">
                  <span className="absolute -start-[1.35rem] top-1 size-2 rounded-full bg-brand" aria-hidden="true" />
                  <p className="text-sm text-ink">
                    {t(item.messageKey, { value: grid(shipment.status) })}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {t(item.actorKey)} ·{" "}
                    <bdi dir="ltr">
                      {new Intl.DateTimeFormat(locale, {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "UTC",
                      }).format(new Date(item.timestamp))}
                    </bdi>
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <form onSubmit={submit} className="mt-7 space-y-4 border-t border-line pt-5">
            <h3 className="font-semibold text-ink">{t("resolveException")}</h3>
            <label className="block text-sm font-medium text-ink">
              {t("status")}
              <select
                value={status}
                onChange={(event) => setStatus(event.currentTarget.value as ShipmentStatus)}
                disabled={!canResolve || mutation.isPending}
                className="mt-1 min-h-11 w-full rounded-lg border border-line bg-canvas px-3 text-ink"
              >
                {(["on_track", "in_transit", "delayed", "at_customs", "delivered"] as const).map((key) => (
                  <option key={key} value={key}>{grid(key)}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-ink">
              {t("eta")}
              <input
                type="datetime-local"
                value={eta}
                onChange={(event) => setEta(event.currentTarget.value)}
                required
                disabled={!canResolve || mutation.isPending}
                className="mt-1 min-h-11 w-full rounded-lg border border-line bg-canvas px-3 text-ink"
              />
            </label>
            <label className="block text-sm font-medium text-ink">
              {t("assignee")}
              <input
                value={assignee}
                onChange={(event) => setAssignee(event.currentTarget.value)}
                maxLength={80}
                disabled={!canResolve || mutation.isPending}
                className="mt-1 min-h-11 w-full rounded-lg border border-line bg-canvas px-3 text-ink"
              />
            </label>
            {!canResolve && <p className="text-sm text-warning">{t("viewerReadOnly")}</p>}
            {mutation.isError && (
              <p role="alert" className="rounded-lg border border-danger/40 p-3 text-sm text-danger">
                {t(mutation.error.message === "conflict" ? "conflict" : "updateFailed")}
              </p>
            )}
            <button
              type="submit"
              disabled={!canResolve || mutation.isPending}
              className="min-h-11 w-full rounded-lg bg-brand px-4 font-medium text-canvas disabled:opacity-50"
            >
              {mutation.isPending ? t("saving") : t("saveChanges")}
            </button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
