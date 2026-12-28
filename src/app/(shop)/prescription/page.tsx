import { PrescriptionForm } from "@/components/storefront/forms";
import { Notice } from "@/components/ui";
import { getProductBySlug } from "@/lib/data";
import { getParam } from "@/lib/utils";

export const instant = false;

export const metadata = {
  title: "Upload prescription",
  description:
    "Send a prescription for pharmacist review. Uploading a file does not approve or dispense medicines.",
};

export default async function PrescriptionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const slug = getParam(sp.product);
  const product = slug ? await getProductBySlug(slug) : null;

  return (
    <div className="container-page py-10 sm:py-14">
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold">
        Pharmacist review
      </p>
      <h1 className="mt-2 font-serif text-4xl text-emerald">
        Upload a prescription
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-mute">
        Files are stored privately and enter a pending review queue. A registered
        pharmacist must review the document. This form never auto-approves a
        supply.
      </p>
      <div className="mt-8 max-w-2xl space-y-6">
        {product ? (
          <Notice tone="gold">
            Linked product: {product.name} ({product.sku}). Classification:{" "}
            {product.classification}.
          </Notice>
        ) : null}
        <div className="rounded-[1.4rem] border border-ink/8 bg-white p-6 sm:p-8">
          <PrescriptionForm
            productId={product?.id}
            enquiryReference={getParam(sp.ref)}
          />
        </div>
      </div>
    </div>
  );
}
