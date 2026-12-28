import { notFound } from "next/navigation";

export const instant = false;
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { canAccessScheduleRecords, canReviewPrescriptions } from "@/lib/permissions";
import { Badge, Notice } from "@/components/ui";
import { ReviewForms } from "@/components/admin/review-forms";

export default async function PrescriptionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAdmin();
  const { id } = await params;
  const rx = await prisma.prescription.findUnique({
    where: { id },
    include: {
      documents: true,
      items: { include: { product: true } },
      reviewEvents: { orderBy: { createdAt: "asc" } },
      scheduleH1Records: true,
      scheduleXRecords: true,
      reviewedBy: true,
    },
  });
  if (!rx) notFound();
  if (canReviewPrescriptions(user.role)) {
    await writeAudit({
      actor: user,
      action: "PRESCRIPTION_VIEW",
      entity: "Prescription",
      entityId: rx.id,
    });
  }

  return (
    <div className="max-w-3xl">
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold">{rx.reference}</p>
      <h1 className="mt-1 font-serif text-4xl text-emerald">{rx.customerName}</h1>
      <div className="mt-3 flex gap-2">
        <Badge>{rx.status.replaceAll("_", " ")}</Badge>
        <Badge tone="muted">{rx.city}</Badge>
      </div>
      <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-mute">Phone</dt>
          <dd>{rx.phone}</dd>
        </div>
        <div>
          <dt className="text-mute">Email</dt>
          <dd>{rx.email}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-mute">Notes</dt>
          <dd>{rx.notes || "—"}</dd>
        </div>
      </dl>
      <div className="mt-6 space-y-2">
        {rx.documents.map((doc) => (
          <a
            key={doc.id}
            href={`/api/admin/prescriptions/${rx.id}/file/${doc.id}`}
            className="block rounded-xl bg-ivory px-4 py-3 text-sm text-teal"
          >
            View document ({doc.mimeType}, {Math.round(doc.sizeBytes / 1024)} KB)
          </a>
        ))}
      </div>
      {rx.items.length ? (
        <ul className="mt-6 text-sm">
          {rx.items.map((item) => (
            <li key={item.id}>
              {item.requestedName || item.product?.name} · {item.product?.classification}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-8">
        <Notice>
          Changing status records a review event. It does not dispense, charge or
          ship medicines.
        </Notice>
      </div>
      {canReviewPrescriptions(user.role) ? (
        <ReviewForms
          prescriptionId={rx.id}
          canSchedule={canAccessScheduleRecords(user.role)}
          hasH1={rx.items.some((item) => item.product?.scheduleH1RecordRequired)}
          hasX={rx.items.some((item) => item.product?.scheduleXControls)}
        />
      ) : (
        <p className="mt-6 text-sm text-mute">Review actions are not available for this role.</p>
      )}
      <h2 className="mt-10 font-serif text-2xl text-emerald">Review history</h2>
      <ol className="mt-3 space-y-2 text-sm text-mute">
        {rx.reviewEvents.map((event) => (
          <li key={event.id}>
            {event.createdAt.toLocaleString("en-IN")} · {event.fromStatus} → {event.toStatus}
            {event.note ? ` · ${event.note}` : ""}
          </li>
        ))}
      </ol>
    </div>
  );
}
