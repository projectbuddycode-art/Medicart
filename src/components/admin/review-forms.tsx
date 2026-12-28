"use client";

import { useActionState } from "react";
import {
  createScheduleH1Action,
  createScheduleXAction,
  reviewPrescriptionAction,
} from "@/actions/admin";
import { Button, Field, Notice, TextArea } from "@/components/ui";

export function ReviewForms({
  prescriptionId,
  canSchedule,
  hasH1,
  hasX,
}: {
  prescriptionId: string;
  canSchedule: boolean;
  hasH1: boolean;
  hasX: boolean;
}) {
  const [reviewState, reviewAction, reviewPending] = useActionState(
    reviewPrescriptionAction,
    {},
  );
  const [h1State, h1Action, h1Pending] = useActionState(
    createScheduleH1Action,
    {},
  );
  const [xState, xAction, xPending] = useActionState(
    createScheduleXAction,
    {},
  );

  return (
    <div className="mt-8 space-y-8">
      <form action={reviewAction} className="space-y-3 rounded-2xl border border-ink/8 bg-white p-5">
        <input type="hidden" name="id" value={prescriptionId} />
        <label className="block text-sm">
          Review status
          <select name="status" className="mt-1 w-full rounded-xl border border-ink/10 px-3 py-2">
            <option value="IN_REVIEW">In review</option>
            <option value="NEEDS_INFO">Needs information</option>
            <option value="APPROVED_FOR_FULFILMENT_REVIEW">
              Approved for fulfilment review (not dispensed)
            </option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </label>
        <TextArea label="Pharmacist note" name="note" />
        {reviewState?.error ? <Notice tone="rx">{reviewState.error}</Notice> : null}
        {reviewState?.message ? <Notice tone="gold">{reviewState.message}</Notice> : null}
        <Button type="submit" disabled={reviewPending}>
          Record review
        </Button>
      </form>

      {canSchedule && hasH1 ? (
        <form action={h1Action} className="space-y-3 rounded-2xl border border-ink/8 bg-white p-5">
          <h3 className="font-medium">Schedule H1 record</h3>
          <p className="text-xs text-mute">
            Retained for three years. Restricted to authorised personnel.
          </p>
          <input type="hidden" name="prescriptionId" value={prescriptionId} />
          <Field label="Patient name" name="patientName" required />
          <Field label="Patient address" name="patientAddress" required />
          <Field label="Prescriber name" name="prescriberName" required />
          <Field label="Prescriber registration no." name="prescriberRegNo" required />
          <Field label="Medicine name" name="medicineName" required />
          <Field label="Quantity" name="quantity" required />
          {h1State?.error ? <Notice tone="rx">{h1State.error}</Notice> : null}
          {h1State?.message ? <Notice tone="gold">{h1State.message}</Notice> : null}
          <Button type="submit" disabled={h1Pending} variant="ghost">
            Store H1 record
          </Button>
        </form>
      ) : null}

      {canSchedule && hasX ? (
        <form action={xAction} className="space-y-3 rounded-2xl border border-ink/8 bg-white p-5">
          <h3 className="font-medium">Schedule X duplicate prescription</h3>
          <input type="hidden" name="prescriptionId" value={prescriptionId} />
          <Field label="Patient name" name="patientName" required />
          <Field label="Prescriber name" name="prescriberName" required />
          <Field label="Medicine name" name="medicineName" required />
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="duplicatePrescriptionKept" required />
            Duplicate prescription retained (two-year retention).
          </label>
          {xState?.error ? <Notice tone="rx">{xState.error}</Notice> : null}
          {xState?.message ? <Notice tone="gold">{xState.message}</Notice> : null}
          <Button type="submit" disabled={xPending} variant="ghost">
            Store Schedule X record
          </Button>
        </form>
      ) : null}
    </div>
  );
}
