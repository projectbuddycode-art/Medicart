import Link from "next/link";
import { prisma } from "@/lib/db";
import { Badge } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { canReviewPrescriptions } from "@/lib/permissions";

export default async function PrescriptionsAdminPage() {
  const user = await requireAdmin();
  const rows = await prisma.prescription.findMany({
    orderBy: { createdAt: "desc" },
    include: { documents: true },
  });
  return (
    <div>
      <h1 className="font-serif text-4xl text-emerald">Prescription queue</h1>
      <p className="mt-2 text-sm text-mute">
        {canReviewPrescriptions(user.role)
          ? "Review is reserved for a pharmacist or owner. Approval here is not a dispense."
          : "You can see the queue. Review actions are limited to pharmacist and owner roles."}
      </p>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/8 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-ink/8 text-mute">
            <tr>
              <th className="px-4 py-3 font-medium">Reference</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Received</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-ink/5">
                <td className="px-4 py-3">
                  <Link href={`/admin/prescriptions/${row.id}`} className="text-teal">
                    {row.reference}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  {row.customerName}
                  <div className="text-xs text-mute">{row.phone}</div>
                </td>
                <td className="px-4 py-3">
                  <Badge tone={row.status === "PENDING_REVIEW" ? "gold" : "emerald"}>
                    {row.status.replaceAll("_", " ")}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-mute">
                  {row.createdAt.toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
