import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { canViewCustomers } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";
import { Notice } from "@/components/ui";

export default async function CustomersPage() {
  const user = await requireAdmin();
  if (!canViewCustomers(user.role)) {
    return (
      <Notice>
        Customer contact details are restricted to the owner and registered pharmacist.
      </Notice>
    );
  }
  await writeAudit({
    actor: user,
    action: "CUSTOMER_VIEW",
    entity: "CustomerDirectory",
  });
  const [enquiries, prescriptions] = await Promise.all([
    prisma.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.prescription.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  const map = new Map<
    string,
    { name: string; phone: string; email: string; city: string; kind: string }
  >();
  for (const row of enquiries) {
    map.set(row.email, {
      name: row.customerName,
      phone: row.phone,
      email: row.email,
      city: row.city,
      kind: "Enquiry",
    });
  }
  for (const row of prescriptions) {
    map.set(row.email, {
      name: row.customerName,
      phone: row.phone,
      email: row.email,
      city: row.city,
      kind: "Prescription",
    });
  }
  return (
    <div>
      <h1 className="font-serif text-4xl text-emerald">Customer information</h1>
      <p className="mt-2 text-sm text-mute">
        Access is logged. Use only for responding to an enquiry or reviewing a
        prescription.
      </p>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/8 bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-ink/8 text-mute">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">City</th>
            </tr>
          </thead>
          <tbody>
            {[...map.values()].map((row) => (
              <tr key={row.email} className="border-b border-ink/5">
                <td className="px-4 py-3">{row.name}</td>
                <td className="px-4 py-3">{row.phone}</td>
                <td className="px-4 py-3">{row.email}</td>
                <td className="px-4 py-3">{row.city}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
