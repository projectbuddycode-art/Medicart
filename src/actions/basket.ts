"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getBasketItems, saveBasketItems } from "@/lib/basket";
import { isRestrictedSchedule } from "@/lib/classifications";

export type BasketState = { error?: string; message?: string };

/** Whole number between 1 and 99; anything else becomes 1. */
function parseQuantity(value: FormDataEntryValue | null) {
  const parsed = Math.floor(Number(value));
  return Number.isFinite(parsed) ? Math.min(99, Math.max(1, parsed)) : 1;
}

export async function addToEnquiryAction(formData: FormData): Promise<BasketState> {
  const productId = String(formData.get("productId") || "");
  const quantity = parseQuantity(formData.get("quantity"));
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return { error: "That product could not be found." };
  }
  if (isRestrictedSchedule(product.classification) || product.requiresPrescription) {
    return {
      error:
        "Prescription medicines cannot be added to an open enquiry basket. Please upload a prescription for pharmacist review.",
    };
  }
  const items = await getBasketItems();
  const existing = items.find((item) => item.productId === productId);
  if (existing) existing.quantity = Math.min(99, existing.quantity + quantity);
  else items.push({ productId, quantity });
  await saveBasketItems(items);
  revalidatePath("/enquiry");
  revalidatePath("/products");
  revalidatePath("/");
  return { message: "Added to your enquiry basket." };
}

export async function removeFromEnquiryAction(formData: FormData) {
  const productId = String(formData.get("productId") || "");
  const items = (await getBasketItems()).filter((item) => item.productId !== productId);
  await saveBasketItems(items);
  revalidatePath("/enquiry");
}

export async function updateEnquiryQtyAction(formData: FormData) {
  const productId = String(formData.get("productId") || "");
  const quantity = parseQuantity(formData.get("quantity"));
  const items = await getBasketItems();
  const row = items.find((item) => item.productId === productId);
  if (row) row.quantity = quantity;
  await saveBasketItems(items);
  revalidatePath("/enquiry");
}
