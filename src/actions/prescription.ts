"use server";

import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import {
  MAX_PRESCRIPTION_BYTES,
  matchesPrescriptionSignature,
  prescriptionSchema,
  validatePrescriptionFile,
} from "@/lib/validations";
import { generateReference } from "@/lib/utils";

export type PrescriptionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

const UPLOAD_DIR = path.join(process.cwd(), "uploads", "prescriptions");

function extensionFor(file: File) {
  if (file.type === "application/pdf") return "pdf";
  if (file.type === "image/png") return "png";
  return "jpg";
}

export async function submitPrescriptionAction(
  _state: PrescriptionState,
  formData: FormData,
): Promise<PrescriptionState> {
  const parsed = prescriptionSchema.safeParse({
    customerName: formData.get("customerName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    city: formData.get("city"),
    notes: formData.get("notes") || "",
    enquiryReference: formData.get("enquiryReference") || "",
    consentPrivacy: formData.get("consentPrivacy") === "on" ? true : false,
    consentReviewOnly: formData.get("consentReviewOnly") === "on" ? true : false,
    consentDataUse: formData.get("consentDataUse") === "on" ? true : false,
  });
  if (!parsed.success) {
    return {
      error: "Please complete the required fields and consents.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const file = formData.get("document");
  if (!(file instanceof File)) {
    return { error: "Please attach a prescription file." };
  }
  const fileError = validatePrescriptionFile(file);
  if (fileError) return { error: fileError };
  if (file.size > MAX_PRESCRIPTION_BYTES) {
    return { error: "The file must be 5 MB or smaller." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesPrescriptionSignature(buffer, file.type, file.name)) {
    return { error: "This file does not open as a PDF, JPG or PNG. Please export or photograph it again." };
  }
  await mkdir(UPLOAD_DIR, { recursive: true });
  const storedName = `${randomUUID()}.${extensionFor(file)}`;
  await writeFile(path.join(UPLOAD_DIR, storedName), buffer);

  const reference = generateReference("RX");
  const productId = String(formData.get("productId") || "");
  const product = productId
    ? await prisma.product.findUnique({ where: { id: productId } })
    : null;

  const prescription = await prisma.prescription.create({
    data: {
      reference,
      customerName: parsed.data.customerName,
      phone: parsed.data.phone,
      email: parsed.data.email.toLowerCase(),
      city: parsed.data.city,
      notes: parsed.data.notes ?? "",
      enquiryReference: parsed.data.enquiryReference ?? "",
      consentPrivacy: true,
      consentReviewOnly: true,
      consentDataUse: true,
      status: "PENDING_REVIEW",
      documents: {
        create: {
          storedName,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
          originalName: file.name.slice(0, 180),
        },
      },
      items: product
        ? {
            create: {
              productId: product.id,
              requestedName: product.name,
              quantity: 1,
            },
          }
        : undefined,
    },
  });

  await writeAudit({
    action: "PRESCRIPTION_SUBMIT",
    entity: "Prescription",
    entityId: prescription.id,
    detail: reference,
  });

  redirect(`/prescription/success?ref=${reference}`);
}
