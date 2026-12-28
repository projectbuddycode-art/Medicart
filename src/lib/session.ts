import "server-only";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { sealData, unsealData } from "iron-session";
import type { Role } from "./permissions";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

export type SessionData = {
  user?: SessionUser;
  basketToken?: string;
};

const COOKIE_NAME = "medicart_session";
const TTL_SECONDS = 60 * 60 * 8;

function password() {
  const value = process.env.SESSION_PASSWORD;
  if (!value || value.length < 32) {
    throw new Error("SESSION_PASSWORD must be at least 32 characters.");
  }
  return value;
}

export async function getSession(): Promise<SessionData> {
  await io();
  const cookie = (await cookies()).get(COOKIE_NAME)?.value;
  if (!cookie) return {};
  try {
    return await unsealData<SessionData>(cookie, { password: password() });
  } catch {
    return {};
  }
}

export async function setSession(data: SessionData) {
  const sealed = await sealData(data, {
    password: password(),
    ttl: TTL_SECONDS,
  });
  (await cookies()).set(COOKIE_NAME, sealed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE_NAME);
}

export async function getCurrentUser() {
  const session = await getSession();
  return session.user ?? null;
}
