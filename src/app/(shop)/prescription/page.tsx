import Image from "next/image";
import { PrescriptionForm } from "@/components/storefront/forms";
import { Notice, PageHeader } from "@/components/ui";
import { classificationLabel } from "@/lib/classifications";
import { getProductBySlug } from "@/lib/data";
import { STILLS } from "@/lib/media";
import { getParam } from "@/lib/utils";

export const instant = false;

export const metadata = {
  title: "Submit a prescription",
  description:
    "Send a prescription for pharmacist review. Uploading a file does not approve or dispense medicines.",
};

const STEPS = [
  {
    title: "You send it",
    text: "Upload a clear photo or PDF of a valid prescription, with your contact details.",
  },
  {
    title: "A pharmacist reads it",
    text: "The file waits in a private queue until a registered pharmacist has reviewed it. Nothing is approved automatically.",
  },
  {
    title: "The pharmacy contacts you",
    text: "Authorised staff get in touch using the details you gave. Supply, if any, happens only after that review.",
  },
];

export default async function PrescriptionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const slug = getParam(sp.product);
  const product = slug ? await getProductBySlug(slug) : null;

  return (
    <div className="container-wide pb-24 sm:pb-32">
      <PageHeader
        eyebrow="Pharmacist review"
        title="Submit a prescription."
        lead="Files are stored privately and enter a review queue. A registered pharmacist must review the document; this form never approves a supply on its own."
      />

      <div className="mt-12 grid gap-x-20 gap-y-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.72fr)]">
        <div className="max-w-2xl">
          {product ? (
            <div className="mb-10">
              <Notice tone="gold">
                About: <strong className="font-semibold">{product.name}</strong> ({product.sku}) ·{" "}
                {classificationLabel(product.classification)}
              </Notice>
            </div>
          ) : null}
          <PrescriptionForm productId={product?.id} enquiryReference={getParam(sp.ref)} />
        </div>

        <aside className="lg:sticky lg:top-[calc(var(--header-h)+3rem)] lg:self-start">
          <div className="arch relative hidden aspect-[7/8] w-full bg-ivory-2 lg:block" data-reveal="clip">
            <Image
              src={STILLS.handoverPortrait.src}
              alt={STILLS.handoverPortrait.alt}
              fill
              sizes="30vw"
              className="object-cover"
            />
          </div>
          <h2 className="eyebrow text-brass-ink lg:mt-10">What happens next</h2>
          <ol className="mt-6 border-t border-ink/12">
            {STEPS.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-2 border-b border-ink/12 py-5">
                <span className="eyebrow pt-1.5 text-mute">{String(index + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block font-serif text-[1.3rem] leading-tight text-forest">
                    {step.title}
                  </span>
                  <span className="mt-1.5 block text-[0.8125rem] leading-6 text-mute">{step.text}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs leading-5 text-mute">
            In an emergency, contact your doctor or local emergency services. This form is
            not monitored for urgent requests.
          </p>
        </aside>
      </div>
    </div>
  );
}
