"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getBasketItems, saveBasketItems } from "@/lib/basket";
import { isRestrictedSchedule } from "@/lib/classifications";

export type BasketState = { error?: string; message?: string };

export async function addToEnquiryAction(formData: FormData): Promise<BasketState> {
  const productId = String(formData.get("productId") || "");
  const quantity = Math.max(1, Number(formData.get("quantity") || 1));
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
  if (existing) existing.quantity += quantity;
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
  const quantity = Math.max(1, Number(formData.get("quantity") || 1));
  const items = await getBasketItems();
  const row = items.find((item) => item.productId === productId);
  if (row) row.quantity = quantity;
  await saveBasketItems(items);
  revalidatePath("/enquiry");
}
