import "server-only";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { prisma } from "./db";
import { getSession, setSession } from "./session";

export type BasketItem = { productId: string; quantity: number };

const COOKIE = "medicart_basket";

async function readToken() {
  const session = await getSession();
  if (session.basketToken) return session.basketToken;
  return (await cookies()).get(COOKIE)?.value ?? null;
}

async function ensureToken() {
  const existing = await readToken();
  if (existing) return existing;
  const next = randomUUID();
  (await cookies()).set(COOKIE, next, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  const session = await getSession();
  await setSession({ ...session, basketToken: next });
  return next;
}

export async function getBasketItems(): Promise<BasketItem[]> {
  const id = await readToken();
  if (!id) return [];
  const row = await prisma.enquiryBasket.findUnique({ where: { token: id } });
  if (!row) return [];
  try {
    return JSON.parse(row.payload) as BasketItem[];
  } catch {
    return [];
  }
}

export async function saveBasketItems(items: BasketItem[]) {
  const id = await ensureToken();
  await prisma.enquiryBasket.upsert({
    where: { token: id },
    update: { payload: JSON.stringify(items) },
    create: { token: id, payload: JSON.stringify(items) },
  });
}

export async function clearBasket() {
  const id = await readToken();
  if (!id) return;
  await prisma.enquiryBasket.deleteMany({ where: { token: id } });
}
