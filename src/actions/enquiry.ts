"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { clearBasket, getBasketItems } from "@/lib/basket";
import { enquirySchema } from "@/lib/validations";
import { generateReference } from "@/lib/utils";
import { isRestrictedSchedule } from "@/lib/classifications";

export type EnquiryState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function submitEnquiryAction(
  _state: EnquiryState,
  formData: FormData,
): Promise<EnquiryState> {
  const parsed = enquirySchema.safeParse({
    customerName: formData.get("customerName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    city: formData.get("city"),
    notes: formData.get("notes") || "",
    consent: formData.get("consent") === "on" ? true : formData.get("consent"),
  });
  if (!parsed.success) {
    return {
      error: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const basket = await getBasketItems();
  if (basket.length === 0) {
    return { error: "Your enquiry basket is empty." };
  }

  const products = await prisma.product.findMany({
    where: { id: { in: basket.map((item) => item.productId) } },
  });
  if (products.some((product) => isRestrictedSchedule(product.classification) || product.requiresPrescription)) {
    return {
      error:
        "Restricted medicines were removed from this flow. Upload a prescription instead.",
    };
  }

  const reference = generateReference("ENQ");
  const enquiry = await prisma.enquiry.create({
    data: {
      reference,
      customerName: parsed.data.customerName,
      phone: parsed.data.phone,
      email: parsed.data.email.toLowerCase(),
      city: parsed.data.city,
      notes: parsed.data.notes ?? "",
      consentAt: new Date(),
      items: {
        create: basket.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      },
    },
  });

  await writeAudit({
    action: "ENQUIRY_CREATE",
    entity: "Enquiry",
    entityId: enquiry.id,
    detail: reference,
  });
  await clearBasket();
  redirect(`/enquiry/success?ref=${reference}`);
}
