"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { loginSchema } from "@/lib/validations";
import { clearSession, setSession } from "@/lib/session";
import type { Role } from "@/lib/permissions";

export type AuthState = { error?: string };

export async function loginAction(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid details." };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });
  const ok =
    user &&
    user.isActive &&
    (await bcrypt.compare(parsed.data.password, user.passwordHash));

  if (!ok || !user) {
    await writeAudit({
      action: "LOGIN_FAILED",
      entity: "User",
      detail: parsed.data.email,
    });
    return { error: "Those credentials were not recognised." };
  }

  await setSession({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as Role,
    },
  });
  await writeAudit({
    actor: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as Role,
    },
    action: "LOGIN",
    entity: "User",
    entityId: user.id,
  });

  const next = String(formData.get("next") || "");
  if (user.role === "CUSTOMER") {
    redirect(next.startsWith("/") ? next : "/account");
  }
  redirect(next.startsWith("/") ? next : "/admin");
}

export async function logoutAction() {
  const { getCurrentUser } = await import("@/lib/session");
  const user = await getCurrentUser();
  if (user) {
    await writeAudit({
      actor: user,
      action: "LOGOUT",
      entity: "User",
      entityId: user.id,
    });
  }
  await clearSession();
  redirect("/");
}
