import { notFound } from "next/navigation";

export const instant = false;
import { prisma } from "@/lib/db";
import { updateEnquiryStatusAction } from "@/actions/admin";
import { Button, Notice } from "@/components/ui";

export default async function EnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const enquiry = await prisma.enquiry.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  });
  if (!enquiry) notFound();
  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-4xl text-emerald">{enquiry.reference}</h1>
      <p className="mt-2 text-sm text-mute">
        {enquiry.customerName} · {enquiry.phone} · {enquiry.email} · {enquiry.city}
      </p>
      <ul className="mt-6 space-y-2 text-sm">
        {enquiry.items.map((item) => (
          <li key={item.id}>
            {item.product.name} × {item.quantity} ({item.product.sku})
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">{enquiry.notes || "No customer notes."}</p>
      <form action={updateEnquiryStatusAction} className="mt-8 space-y-3 rounded-2xl bg-white p-5">
        <input type="hidden" name="id" value={enquiry.id} />
        <label className="block text-sm">
          Status
          <select name="status" defaultValue={enquiry.status} className="mt-1 w-full rounded-xl border px-3 py-2">
            <option value="OPEN">Open</option>
            <option value="IN_REVIEW">In review</option>
            <option value="AWAITING_CUSTOMER">Awaiting customer</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
        </label>
        <label className="block text-sm">
          Staff notes
          <textarea
            name="staffNotes"
            defaultValue={enquiry.staffNotes}
            className="mt-1 w-full rounded-xl border px-3 py-2"
            rows={4}
          />
        </label>
        <Button type="submit">Update enquiry</Button>
      </form>
      <div className="mt-6">
        <Notice>This record is an enquiry, not a paid order or a medicine supply.</Notice>
      </div>
    </div>
  );
}
