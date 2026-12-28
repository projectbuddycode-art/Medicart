"use client";

import { useActionState } from "react";
import { submitEnquiryAction } from "@/actions/enquiry";
import { submitPrescriptionAction } from "@/actions/prescription";
import { loginAction } from "@/actions/auth";
import { Button, Field, Notice, TextArea } from "@/components/ui";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Email" name="email" type="email" required />
      <Field label="Password" name="password" type="password" required />
      {state?.error ? <Notice tone="rx">{state.error}</Notice> : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

export function EnquiryForm() {
  const [state, action, pending] = useActionState(
    submitEnquiryAction,
    {},
  );
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Full name"
          name="customerName"
          required
          error={state?.fieldErrors?.customerName?.[0]}
        />
        <Field
          label="Mobile"
          name="phone"
          required
          placeholder="10-digit mobile"
          error={state?.fieldErrors?.phone?.[0]}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          required
          error={state?.fieldErrors?.email?.[0]}
        />
        <Field
          label="City"
          name="city"
          required
          error={state?.fieldErrors?.city?.[0]}
        />
      </div>
      <TextArea
        label="Notes for the pharmacy"
        name="notes"
        placeholder="Pack size, preferred brand, or timing"
      />
      <label className="flex items-start gap-3 text-sm leading-6 text-mute">
        <input type="checkbox" name="consent" className="mt-1" required />
        <span>
          I consent to Medicart storing this enquiry so authorised staff can
          respond. This is not a paid order and does not dispense medicines.
        </span>
      </label>
      {state?.error ? <Notice tone="rx">{state.error}</Notice> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Submit enquiry"}
      </Button>
    </form>
  );
}

export function PrescriptionForm({
  productId,
  enquiryReference,
}: {
  productId?: string;
  enquiryReference?: string;
}) {
  const [state, action, pending] = useActionState(
    submitPrescriptionAction,
    {},
  );
  return (
    <form action={action} className="space-y-4" encType="multipart/form-data">
      {productId ? <input type="hidden" name="productId" value={productId} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" name="customerName" required />
        <Field label="Mobile" name="phone" required placeholder="10-digit mobile" />
        <Field label="Email" name="email" type="email" required />
        <Field label="City" name="city" required />
      </div>
      <Field
        label="Related enquiry reference (optional)"
        name="enquiryReference"
        defaultValue={enquiryReference}
        placeholder="ENQ-…"
      />
      <TextArea
        label="Notes for the pharmacist"
        name="notes"
        placeholder="Prescriber name, patient age, or the medicines requested"
      />
      <label className="block">
        <span className="mb-1.5 block text-sm text-ink">
          Prescription file <span className="text-teal">*</span>
        </span>
        <input
          name="document"
          type="file"
          required
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          className="w-full rounded-xl border border-dashed border-ink/15 bg-ivory px-3 py-4 text-sm"
        />
        <span className="mt-1 block text-xs text-mute">
          PDF, JPG or PNG. Maximum 5 MB.
        </span>
      </label>
      <div className="space-y-3 rounded-2xl bg-ivory p-4 text-sm leading-6 text-mute">
        <label className="flex items-start gap-3">
          <input type="checkbox" name="consentPrivacy" className="mt-1" required />
          <span>
            I consent to the pharmacy storing this document for pharmacist review,
            as described in the Privacy Policy.
          </span>
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="consentReviewOnly" className="mt-1" required />
          <span>
            I understand that uploading a prescription does not approve, dispense
            or deliver medicines.
          </span>
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="consentDataUse" className="mt-1" required />
          <span>
            I agree that only authorised personnel may access this file, and that
            it will be retained only as long as pharmacy and data-protection
            obligations require.
          </span>
        </label>
      </div>
      {state?.error ? <Notice tone="rx">{state.error}</Notice> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Uploading…" : "Submit for pharmacist review"}
      </Button>
    </form>
  );
}
