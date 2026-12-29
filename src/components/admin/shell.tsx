import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import { AdminMobileMenu } from "@/components/admin/mobile-menu";
import { Logo } from "@/components/logo";
import type { Role } from "@/lib/permissions";
import { roleLabel } from "@/lib/permissions";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/prescriptions", label: "Prescriptions" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/brands", label: "Brands" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/settings", label: "Pharmacy settings" },
  { href: "/admin/audit", label: "Audit history" },
];

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: Role };
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full bg-ivory">
      <aside className="hidden w-64 shrink-0 flex-col bg-forest text-white md:flex">
        <div className="p-5">
          <Logo light />
          <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-gold">
            Administration
          </p>
        </div>
        <nav aria-label="Administration" className="flex-1 space-y-1 px-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block rounded-xl px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4 text-xs text-white/60">
          <p className="text-white">{user.name}</p>
          <p>{roleLabel(user.role)}</p>
          <form action={logoutAction} className="mt-3">
            <button className="text-gold" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Phones and small tablets: the same links, in a native disclosure. */}
        <AdminMobileMenu links={links}>
          <form action={logoutAction} className="border-t border-ivory/14 px-4 py-3 text-sm">
            <span className="text-ivory/70">
              {user.name}, {roleLabel(user.role)}
            </span>
            <button className="ml-4 py-1 text-brass" type="submit">
              Sign out
            </button>
          </form>
        </AdminMobileMenu>
        <header className="flex items-center justify-between gap-4 border-b border-ink/8 bg-white px-4 py-3 md:px-8">
          <Link href="/" className="text-sm text-teal">
            View storefront
          </Link>
          <span className="truncate text-sm text-mute">{user.email}</span>
        </header>
        <div className="flex-1 px-4 py-8 md:px-8">{children}</div>
      </div>
    </div>
  );
}
