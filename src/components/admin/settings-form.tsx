"use client";

import { useActionState } from "react";
import type { PharmacySettings } from "@prisma/client";
import { saveSettingsAction } from "@/actions/admin";
import { Button, Field, Notice } from "@/components/ui";

export function SettingsForm({ settings }: { settings: PharmacySettings }) {
  const [state, action, pending] = useActionState(
    saveSettingsAction,
    {},
  );
  return (
    <form action={action} className="max-w-2xl space-y-4">
      <Field label="Legal name" name="legalName" required defaultValue={settings.legalName} />
      <Field label="Trading name" name="tradingName" required defaultValue={settings.tradingName} />
      <Field
        label="Premises address"
        name="premisesAddress"
        required
        defaultValue={settings.premisesAddress}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="City" name="city" defaultValue={settings.city} />
        <Field label="State" name="state" defaultValue={settings.state} />
        <Field label="PIN" name="pincode" defaultValue={settings.pincode} />
      </div>
      <Field label="Phone" name="phone" defaultValue={settings.phone} />
      <Field label="Email" name="email" type="email" required defaultValue={settings.email} />
      <Field label="Working hours" name="workingHours" defaultValue={settings.workingHours} />
      <Field
        label="Drug licence number"
        name="drugLicenceNumber"
        defaultValue={settings.drugLicenceNumber}
      />
      <Field
        label="Licence validity"
        name="drugLicenceValidity"
        defaultValue={settings.drugLicenceValidity}
      />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="licenceVerified" defaultChecked={settings.licenceVerified} />
        Licence verified from original documents
      </label>
      <Field label="Pharmacist name" name="pharmacistName" defaultValue={settings.pharmacistName} />
      <Field
        label="Pharmacist registration no."
        name="pharmacistRegNo"
        defaultValue={settings.pharmacistRegNo}
      />
      <Field
        label="Registration council"
        name="pharmacistRegCouncil"
        defaultValue={settings.pharmacistRegCouncil}
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="pharmacistVerified"
          defaultChecked={settings.pharmacistVerified}
        />
        Pharmacist details verified
      </label>
      <Field label="GSTIN" name="gstin" defaultValue={settings.gstin} />
      <Field
        label="Announcement bar"
        name="announcementText"
        defaultValue={settings.announcementText}
      />
      <Field label="Support phone" name="supportPhone" defaultValue={settings.supportPhone} />
      <Field
        label="Support email"
        name="supportEmail"
        type="email"
        defaultValue={settings.supportEmail}
      />
      <Field
        label="Grievance officer"
        name="grievanceOfficer"
        defaultValue={settings.grievanceOfficer}
      />
      <Field
        label="Grievance email"
        name="grievanceEmail"
        type="email"
        defaultValue={settings.grievanceEmail}
      />
      <Field
        label="Privacy contact"
        name="privacyContact"
        type="email"
        defaultValue={settings.privacyContact}
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="enquiryFirstMode"
          defaultChecked={settings.enquiryFirstMode}
        />
        Enquiry-first mode
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="onlineDispensingEnabled"
          defaultChecked={settings.onlineDispensingEnabled}
        />
        Enable online dispensing (blocked unless licence is verified)
      </label>
      {state?.error ? <Notice tone="rx">{state.error}</Notice> : null}
      {state?.message ? <Notice tone="gold">{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save settings"}
      </Button>
    </form>
  );
}
