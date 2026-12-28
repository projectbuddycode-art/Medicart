import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/shell";

export const instant = false;

export const metadata = { title: "Admin" };

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();
  return <AdminShell user={user}>{children}</AdminShell>;
}
