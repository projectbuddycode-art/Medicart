import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { logoutAction } from "@/actions/auth";
import { Button, Notice } from "@/components/ui";
import { roleLabel } from "@/lib/permissions";

export const instant = false;
export const metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="container-page py-16">
        <h1 className="font-serif text-4xl text-emerald">Account</h1>
        <p className="mt-3 text-sm text-mute">
          Customers do not need an account to send an enquiry or a prescription.
        </p>
        <div className="mt-6">
          <Button href="/login">Staff sign in</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="container-page py-16">
      <h1 className="font-serif text-4xl text-emerald">{user.name}</h1>
      <p className="mt-2 text-sm text-mute">
        {user.email} · {roleLabel(user.role)}
      </p>
      <div className="mt-6 max-w-xl">
        <Notice>
          Administrative sessions expire after eight hours. Prescription files remain
          inaccessible from this page.
        </Notice>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {user.role !== "CUSTOMER" ? (
          <Button href="/admin">Open admin</Button>
        ) : null}
        <form action={logoutAction}>
          <Button type="submit" variant="ghost">
            Sign out
          </Button>
        </form>
        <Link href="/prescription" className="text-sm text-teal">
          Upload a prescription
        </Link>
      </div>
    </div>
  );
}
