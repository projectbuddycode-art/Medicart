import { Button, Notice } from "@/components/ui";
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
    <div className="container-page py-16">
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold">Received</p>
      <h1 className="mt-2 font-serif text-4xl text-emerald">
        Your prescription is with the pharmacist
      </h1>
      <div className="mt-6 max-w-xl space-y-4">
        <Notice tone="gold">
          Reference <strong className="text-forest">{ref || "issued"}</strong>.
          Keep this number. The file is pending review and has not been approved
          or dispensed.
        </Notice>
        <p className="text-sm leading-7 text-mute">
          Authorised staff will contact you using the details you provided if
          more information is required.
        </p>
        <Button href="/">Return home</Button>
      </div>
    </div>
  );
}
