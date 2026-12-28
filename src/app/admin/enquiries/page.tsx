import Link from "next/link";
import { prisma } from "@/lib/db";
import { Badge } from "@/components/ui";

export default async function EnquiriesPage() {
  const rows = await prisma.enquiry.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });
  return (
    <div>
      <h1 className="font-serif text-4xl text-emerald">Customer enquiries</h1>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/8 bg-white">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-ink/8 text-mute">
            <tr>
              <th className="px-4 py-3 font-medium">Reference</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Items</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-ink/5">
                <td className="px-4 py-3">
                  <Link className="text-teal" href={`/admin/enquiries/${row.id}`}>
                    {row.reference}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  {row.customerName}
                  <div className="text-xs text-mute">{row.phone}</div>
                </td>
                <td className="px-4 py-3">{row.items.length}</td>
                <td className="px-4 py-3">
                  <Badge>{row.status.replaceAll("_", " ")}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
