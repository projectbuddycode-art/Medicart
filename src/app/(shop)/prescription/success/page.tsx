import Link from "next/link";
import { Notice, PageHeader } from "@/components/ui";
import { getParam } from "@/lib/utils";

export const instant = false;
export const metadata = { title: "Prescription received" };

export default async function PrescriptionSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ref = getParam((await searchParams).ref);
  return (
    <div className="container-page pb-24 sm:pb-32">
      <PageHeader eyebrow="Received" title="Your prescription is with the pharmacist." />
      <div className="mt-10 max-w-xl space-y-6">
        <Notice tone="gold">
          Reference <strong className="font-semibold text-forest">{ref || "issued"}</strong>. Keep
          this number. The file is pending review and has not been approved or dispensed.
        </Notice>
        <p className="text-sm leading-7 text-mute">
          Authorised staff will contact you using the details you provided if more
          information is required.
        </p>
        <Link href="/" className="btn btn-emerald">
          Return home
        </Link>
      </div>
    </div>
  );
}
