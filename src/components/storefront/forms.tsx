"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent, type ReactNode } from "react";
import { loginAction } from "@/actions/auth";
import { submitEnquiryAction } from "@/actions/enquiry";
import { submitPrescriptionAction } from "@/actions/prescription";
import { IconCheck, IconUpload } from "@/components/icons";
import { Field, Notice, TextArea } from "@/components/ui";
import { cn } from "@/lib/utils";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const FILE_TYPES = ["application/pdf", "image/jpeg", "image/png"];

/**
 * React clears a form once its action returns, even when the server answers
 * with a validation error. Submitting through a transition keeps everything
 * the customer typed. The `action` attribute stays, so forms work without JS.
 */
function keepValues(action: (data: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  };
}

function Consent({ name, children }: { name: string; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-[0.8125rem] leading-6 text-mute">
      <input type="checkbox" name={name} className="check" required />
      <span>{children}</span>
    </label>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, {});
  return (
    <form action={action} onSubmit={keepValues(action)} className="space-y-6">
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Email" name="email" type="email" required autoComplete="username" inputMode="email" />
      <Field label="Password" name="password" type="password" required autoComplete="current-password" />
      {state?.error ? <Notice tone="rx">{state.error}</Notice> : null}
      <button type="submit" disabled={pending} className="btn btn-emerald w-full">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export function EnquiryForm() {
  const [state, action, pending] = useActionState(submitEnquiryAction, {});
  return (
    <form action={action} onSubmit={keepValues(action)} className="space-y-6">
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
        <Field
          label="Full name"
          name="customerName"
          required
          autoComplete="name"
          error={state?.fieldErrors?.customerName?.[0]}
        />
        <Field
          label="Mobile"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          inputMode="tel"
          placeholder="10-digit mobile"
          error={state?.fieldErrors?.phone?.[0]}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          error={state?.fieldErrors?.email?.[0]}
        />
        <Field
          label="City"
          name="city"
          required
          autoComplete="address-level2"
          error={state?.fieldErrors?.city?.[0]}
        />
      </div>
      <TextArea
        label="Notes for the pharmacy"
        name="notes"
        placeholder="Pack size, preferred brand, or timing"
      />
      <Consent name="consent">
        I consent to Medicart storing this enquiry so authorised staff can respond.
        This is not a paid order and does not dispense medicines.
      </Consent>
      {state?.error ? <Notice tone="rx">{state.error}</Notice> : null}
      <button type="submit" disabled={pending} className="btn btn-emerald w-full sm:w-auto">
        {pending ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Prescription file picker. A native file input underneath (so phones offer
 * the camera, photo library and files), presented as one large target.
 * Size and type are checked here for a fast answer and again on the server.
 */
function PrescriptionFile() {
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [problem, setProblem] = useState("");

  return (
    <div>
      <span className="block text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-mute">
        Prescription file <span className="text-emerald">*</span>
      </span>
      <label
        className={cn(
          "mt-3 flex cursor-pointer items-center gap-4 border border-dashed px-5 py-6 transition-colors duration-500",
          "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-emerald",
          problem
            ? "border-rx bg-rx/5"
            : file
              ? "border-emerald bg-emerald/5"
              : "border-ink/30 bg-white hover:border-emerald",
        )}
      >
        <span
          className={cn(
            "grid h-11 w-11 flex-none place-items-center rounded-full",
            file && !problem ? "bg-emerald text-ivory" : "bg-ivory-2 text-emerald",
          )}
        >
          {file && !problem ? <IconCheck size={18} /> : <IconUpload size={18} />}
        </span>
        <span className="min-w-0 flex-1 text-sm leading-6">
          <span className="block truncate font-semibold text-ink">
            {file ? file.name : "Choose a file or take a photo"}
          </span>
          <span className="block text-[0.8125rem] text-mute">
            {file ? `${formatBytes(file.size)} · tap to replace` : "PDF, JPG or PNG. Maximum 5 MB."}
          </span>
        </span>
        <input
          name="document"
          type="file"
          required
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          className="sr-only"
          aria-describedby="prescription-file-help"
          onChange={(event) => {
            const picked = event.currentTarget.files?.[0];
            if (!picked) {
              setFile(null);
              setProblem("");
              return;
            }
            setFile({ name: picked.name, size: picked.size });
            setProblem(
              picked.size > MAX_FILE_BYTES
                ? "This file is larger than 5 MB. Please choose a smaller file or a lower-resolution photo."
                : picked.type && !FILE_TYPES.includes(picked.type)
                  ? "Please choose a PDF, JPG or PNG file."
                  : "",
            );
          }}
        />
      </label>
      <p id="prescription-file-help" className="mt-2 text-xs leading-5 text-mute" aria-live="polite">
        {problem ? (
          <span className="text-rx">{problem}</span>
        ) : (
          "Make sure the prescriber’s name, the date and every medicine are clearly readable."
        )}
      </p>
    </div>
  );
}

export function PrescriptionForm({
  productId,
  enquiryReference,
}: {
  productId?: string;
  enquiryReference?: string;
}) {
  const [state, action, pending] = useActionState(submitPrescriptionAction, {});
  return (
    <form action={action} onSubmit={keepValues(action)} className="space-y-8">
      {productId ? <input type="hidden" name="productId" value={productId} /> : null}

      <section aria-labelledby="rx-step-details">
        <h2 id="rx-step-details" className="eyebrow mb-6 text-brass-ink">
          01 — Your details
        </h2>
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          <Field
            label="Full name"
            name="customerName"
            required
            autoComplete="name"
            error={state?.fieldErrors?.customerName?.[0]}
          />
          <Field
            label="Mobile"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            placeholder="10-digit mobile"
            error={state?.fieldErrors?.phone?.[0]}
          />
          <Field
            label="Email"
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            error={state?.fieldErrors?.email?.[0]}
          />
          <Field
            label="City"
            name="city"
            required
            autoComplete="address-level2"
            error={state?.fieldErrors?.city?.[0]}
          />
        </div>
      </section>

      <section className="border-t border-ink/12 pt-8" aria-labelledby="rx-step-file">
        <h2 id="rx-step-file" className="eyebrow mb-6 text-brass-ink">
          02 — The prescription
        </h2>
        <div className="space-y-6">
          <PrescriptionFile />
          <TextArea
            label="Notes for the pharmacist"
            name="notes"
            placeholder="Prescriber name, patient age, or the medicines requested"
          />
          <Field
            label="Related enquiry reference (optional)"
            name="enquiryReference"
            defaultValue={enquiryReference}
            placeholder="ENQ-…"
          />
        </div>
      </section>

      <section className="border-t border-ink/12 pt-8" aria-labelledby="rx-step-consent">
        <h2 id="rx-step-consent" className="eyebrow mb-6 text-brass-ink">
          03 — Consent
        </h2>
        <div className="space-y-4">
          <Consent name="consentPrivacy">
            I consent to the pharmacy storing this document for pharmacist review, as
            described in the{" "}
            <Link href="/legal/privacy" className="text-emerald underline underline-offset-4">
              Privacy Policy
            </Link>
            .
          </Consent>
          <Consent name="consentReviewOnly">
            I understand that uploading a prescription does not approve, dispense or
            deliver medicines.
          </Consent>
          <Consent name="consentDataUse">
            I agree that only authorised personnel may access this file, and that it will
            be retained only as long as pharmacy and data-protection obligations require.
          </Consent>
        </div>
      </section>

      {state?.error ? <Notice tone="rx">{state.error}</Notice> : null}
      <button type="submit" disabled={pending} className="btn btn-emerald w-full sm:w-auto">
        {pending ? "Uploading…" : "Submit for pharmacist review"}
      </button>
    </form>
  );
}
