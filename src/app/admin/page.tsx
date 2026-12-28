import Link from "next/link";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { Notice } from "@/components/ui";

export default async function AdminHome() {
  const [settings, pendingRx, openEnquiries, products, audits] = await Promise.all([
    getSettings(),
    prisma.prescription.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.enquiry.count({ where: { status: "OPEN" } }),
    prisma.product.count(),
    prisma.auditLog.count(),
  ]);

  const stats = [
    { label: "Pending prescriptions", value: pendingRx, href: "/admin/prescriptions" },
    { label: "Open enquiries", value: openEnquiries, href: "/admin/enquiries" },
    { label: "Catalogue items", value: products, href: "/admin/products" },
    { label: "Audit events", value: audits, href: "/admin/audit" },
  ];

  return (
    <div>
      <h1 className="font-serif text-4xl text-emerald">Overview</h1>
      <p className="mt-2 text-sm text-mute">
        Enquiry-first mode is {settings.enquiryFirstMode ? "on" : "off"}. Online
        dispensing is {settings.onlineDispensingEnabled ? "enabled" : "disabled"}.
      </p>
      <div className="mt-6">
        <Notice tone="gold">
          Licence verified: {settings.licenceVerified ? "yes" : "no"}. Pharmacist
          verified: {settings.pharmacistVerified ? "yes" : "no"}. Restricted
          medicines cannot be checked out regardless of these flags.
        </Notice>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-2xl border border-ink/8 bg-white p-5"
          >
            <p className="text-3xl font-medium tracking-tight text-emerald">{stat.value}</p>
            <p className="mt-1 text-sm text-mute">{stat.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
