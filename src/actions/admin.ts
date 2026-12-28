"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { Classification, EnquiryStatus, PrescriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import {
  canChangeClassification,
  canManageSettings,
  canReviewPrescriptions,
  canAccessScheduleRecords,
} from "@/lib/permissions";
import {
  productSchema,
  scheduleH1Schema,
  scheduleXSchema,
  settingsSchema,
} from "@/lib/validations";
import { deriveClassificationFlags } from "@/lib/classifications";
import { threeYearsFrom, twoYearsFrom } from "@/lib/utils";

export type AdminState = { error?: string; message?: string };

export async function reviewPrescriptionAction(
  _state: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requireAdmin();
  if (!canReviewPrescriptions(user.role)) {
    return { error: "Only a registered pharmacist or owner can review prescriptions." };
  }
  const id = String(formData.get("id") || "");
  const toStatus = String(formData.get("status") || "") as PrescriptionStatus;
  const note = String(formData.get("note") || "").slice(0, 2000);
  const allowed: PrescriptionStatus[] = [
    "IN_REVIEW",
    "NEEDS_INFO",
    "APPROVED_FOR_FULFILMENT_REVIEW",
    "REJECTED",
    "CANCELLED",
  ];
  if (!allowed.includes(toStatus)) {
    return { error: "That review status is not permitted." };
  }
  const current = await prisma.prescription.findUnique({ where: { id } });
  if (!current) return { error: "Prescription not found." };

  await prisma.prescription.update({
    where: { id },
    data: {
      status: toStatus,
      pharmacistNote: note,
      reviewedById: user.id,
      reviewedAt: new Date(),
    },
  });
  await prisma.prescriptionReviewEvent.create({
    data: {
      prescriptionId: id,
      actorId: user.id,
      actorRole: user.role,
      fromStatus: current.status,
      toStatus,
      note,
    },
  });
  await writeAudit({
    actor: user,
    action: "PRESCRIPTION_REVIEW",
    entity: "Prescription",
    entityId: id,
    detail: `${current.status} → ${toStatus}`,
  });
  revalidatePath(`/admin/prescriptions/${id}`);
  revalidatePath("/admin/prescriptions");
  return { message: "Review recorded. This is not an automatic dispense." };
}

export async function createScheduleH1Action(
  _state: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requireAdmin();
  if (!canAccessScheduleRecords(user.role)) {
    return { error: "Schedule H1 records are restricted to authorised personnel." };
  }
  const prescriptionId = String(formData.get("prescriptionId") || "");
  const parsed = scheduleH1Schema.safeParse({
    patientName: formData.get("patientName"),
    patientAddress: formData.get("patientAddress"),
    prescriberName: formData.get("prescriberName"),
    prescriberRegNo: formData.get("prescriberRegNo"),
    medicineName: formData.get("medicineName"),
    quantity: formData.get("quantity"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Incomplete H1 record." };
  }
  const record = await prisma.scheduleH1Record.create({
    data: {
      prescriptionId,
      pharmacistId: user.id,
      ...parsed.data,
      retainedUntil: threeYearsFrom(),
    },
  });
  await writeAudit({
    actor: user,
    action: "H1_RECORD_CREATE",
    entity: "ScheduleH1Record",
    entityId: record.id,
    detail: prescriptionId,
  });
  revalidatePath(`/admin/prescriptions/${prescriptionId}`);
  return { message: "Schedule H1 record stored with a three-year retention date." };
}

export async function createScheduleXAction(
  _state: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requireAdmin();
  if (!canAccessScheduleRecords(user.role)) {
    return { error: "Schedule X records are restricted to authorised personnel." };
  }
  const prescriptionId = String(formData.get("prescriptionId") || "");
  const parsed = scheduleXSchema.safeParse({
    patientName: formData.get("patientName"),
    prescriberName: formData.get("prescriberName"),
    medicineName: formData.get("medicineName"),
    duplicatePrescriptionKept: formData.get("duplicatePrescriptionKept") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Incomplete Schedule X record." };
  }
  const record = await prisma.scheduleXRecord.create({
    data: {
      prescriptionId,
      pharmacistId: user.id,
      patientName: parsed.data.patientName,
      prescriberName: parsed.data.prescriberName,
      medicineName: parsed.data.medicineName,
      duplicatePrescriptionKept: true,
      retainedUntil: twoYearsFrom(),
    },
  });
  await writeAudit({
    actor: user,
    action: "SCHEDULE_X_RECORD_ACCESS",
    entity: "ScheduleXRecord",
    entityId: record.id,
    detail: prescriptionId,
  });
  revalidatePath(`/admin/prescriptions/${prescriptionId}`);
  return { message: "Schedule X duplicate-prescription record stored for two years." };
}

export async function updateEnquiryStatusAction(formData: FormData) {
  const user = await requireAdmin();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as EnquiryStatus;
  const staffNotes = String(formData.get("staffNotes") || "").slice(0, 2000);
  await prisma.enquiry.update({
    where: { id },
    data: { status, staffNotes },
  });
  await writeAudit({
    actor: user,
    action: "ENQUIRY_UPDATE",
    entity: "Enquiry",
    entityId: id,
    detail: status,
  });
  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${id}`);
}

export async function saveSettingsAction(
  _state: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requireAdmin();
  if (!canManageSettings(user.role)) {
    return { error: "Only the owner can change pharmacy settings." };
  }
  const bool = (name: string) => formData.get(name) === "on";
  const parsed = settingsSchema.safeParse({
    legalName: formData.get("legalName"),
    tradingName: formData.get("tradingName"),
    premisesAddress: formData.get("premisesAddress"),
    city: formData.get("city"),
    state: formData.get("state"),
    pincode: formData.get("pincode"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    workingHours: formData.get("workingHours"),
    drugLicenceNumber: formData.get("drugLicenceNumber"),
    drugLicenceValidity: formData.get("drugLicenceValidity"),
    licenceVerified: bool("licenceVerified"),
    pharmacistName: formData.get("pharmacistName"),
    pharmacistRegNo: formData.get("pharmacistRegNo"),
    pharmacistRegCouncil: formData.get("pharmacistRegCouncil"),
    pharmacistVerified: bool("pharmacistVerified"),
    gstin: formData.get("gstin") || "",
    announcementText: formData.get("announcementText"),
    supportPhone: formData.get("supportPhone"),
    supportEmail: formData.get("supportEmail"),
    grievanceOfficer: formData.get("grievanceOfficer"),
    grievanceEmail: formData.get("grievanceEmail"),
    privacyContact: formData.get("privacyContact"),
    onlineDispensingEnabled: bool("onlineDispensingEnabled"),
    enquiryFirstMode: bool("enquiryFirstMode"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid settings." };
  }
  if (parsed.data.onlineDispensingEnabled && !parsed.data.licenceVerified) {
    return {
      error:
        "Online dispensing cannot be enabled until a verified retail drug licence is recorded.",
    };
  }
  await prisma.pharmacySettings.update({
    where: { id: "default" },
    data: parsed.data,
  });
  await writeAudit({
    actor: user,
    action: "SETTINGS_UPDATE",
    entity: "PharmacySettings",
    entityId: "default",
  });
  updateTag("settings");
  revalidatePath("/");
  revalidatePath("/admin/settings");
  return { message: "Settings saved. Public legal claims follow the verification flags." };
}

export async function saveProductAction(
  _state: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requireAdmin();
  const id = String(formData.get("id") || "");
  const classification = String(formData.get("classification") || "") as Classification;
  if (!canChangeClassification(user.role) && id) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (existing && existing.classification !== classification) {
      return { error: "Only a pharmacist or owner may change a medicine classification." };
    }
  }
  const flags = deriveClassificationFlags(classification);
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    sku: formData.get("sku"),
    genericName: formData.get("genericName") || "",
    manufacturer: formData.get("manufacturer"),
    packSize: formData.get("packSize"),
    description: formData.get("description"),
    warning: formData.get("warning") || "",
    categoryId: formData.get("categoryId"),
    brandId: formData.get("brandId"),
    classification,
    image: formData.get("image"),
    isNew: formData.get("isNew") === "on",
    isFeatured: formData.get("isFeatured") === "on",
    priceInPaise: formData.get("priceInPaise")
      ? Number(formData.get("priceInPaise"))
      : null,
    mrpInPaise: formData.get("mrpInPaise")
      ? Number(formData.get("mrpInPaise"))
      : null,
    inventoryStatus: formData.get("inventoryStatus") || "ENQUIRY",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid product." };
  }
  const data = {
    ...parsed.data,
    ...flags,
    checkoutAllowed: false,
    isDemonstration: true,
    gallery: JSON.stringify([parsed.data.image]),
  };
  if (id) {
    await prisma.product.update({ where: { id }, data });
    await writeAudit({
      actor: user,
      action: "PRODUCT_UPDATE",
      entity: "Product",
      entityId: id,
    });
  } else {
    const created = await prisma.product.create({ data });
    await writeAudit({
      actor: user,
      action: "PRODUCT_CREATE",
      entity: "Product",
      entityId: created.id,
    });
  }
  updateTag("products");
  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect("/admin/products");
}

export async function savePageAction(formData: FormData) {
  const user = await requireAdmin();
  if (!canManageSettings(user.role)) {
    return;
  }
  const slug = String(formData.get("slug") || "");
  const title = String(formData.get("title") || "");
  const body = String(formData.get("body") || "");
  await prisma.sitePage.update({
    where: { slug },
    data: { title, body },
  });
  updateTag("pages");
  revalidatePath(`/legal/${slug}`);
  revalidatePath("/admin/content");
}
