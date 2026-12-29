import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import { Notice } from "@/components/ui";
import { roleLabel } from "@/lib/permissions";
import { getCurrentUser } from "@/lib/session";

export const instant = false;
export const metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="container-page py-16 sm:py-24">
        <p className="eyebrow text-brass-ink">Account</p>
        <h1 className="display-md mt-4 text-forest">No account needed.</h1>
        <p className="mt-4 max-w-xl text-sm leading-7 text-mute">
          Customers do not need an account to send an enquiry or a prescription.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Link href="/products" className="btn btn-emerald">
            Browse the collection
          </Link>
          <Link href="/login" className="link-line text-[0.8125rem] font-semibold tracking-wide text-emerald">
            Staff sign in
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className="container-page py-16 sm:py-24">
      <p className="eyebrow text-brass-ink">{roleLabel(user.role)}</p>
      <h1 className="display-md mt-4 text-forest">{user.name}</h1>
      <p className="mt-3 text-sm text-mute">{user.email}</p>
      <div className="mt-8 max-w-xl">
        <Notice>
          Administrative sessions expire after eight hours. Prescription files remain
          inaccessible from this page.
        </Notice>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        {user.role !== "CUSTOMER" ? (
          <Link href="/admin" className="btn btn-emerald">
            Open admin
          </Link>
        ) : null}
        <form action={logoutAction}>
          <button type="submit" className="btn btn-outline">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
