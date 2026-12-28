import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser } from "./session";
import { canAccessAdmin, type Role } from "./permissions";

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(roles?: Role[]) {
  const user = await requireUser();
  if (roles) {
    if (!roles.includes(user.role)) redirect("/admin?unauthorized=1");
  } else if (!canAccessAdmin(user.role)) {
    redirect("/login");
  }
  return user;
}
