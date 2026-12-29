import Image from "next/image";
import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { Notice, PageHeader } from "@/components/ui";
import { getSettings } from "@/lib/data";
import { STILLS } from "@/lib/media";

export const metadata = {
  title: "The pharmacy",
  description: "About Medicart: how the pharmacy works, and its legal identity.",
};

const PENDING = "Pending verification";

export default async function AboutPage() {
  const settings = await getSettings();
  const licence = settings.licenceVerified;
  const pharmacist = settings.pharmacistVerified;

  const identity = [
    { label: "Trading name", value: settings.tradingName },
    { label: "Legal name", value: licence ? settings.legalName : PENDING },
    {
      label: "Licensed premises",
      value: licence
        ? `${settings.premisesAddress}, ${settings.city}, ${settings.state} ${settings.pincode}`
        : PENDING,
    },
    {
      label: "Retail drug licence",
      value: licence
        ? `${settings.drugLicenceNumber} (valid ${settings.drugLicenceValidity})`
        : "Not published until a verified licence copy is supplied",
    },
    {
      label: "Registered pharmacist",
      value: pharmacist
        ? `${settings.pharmacistName}, ${settings.pharmacistRegNo} (${settings.pharmacistRegCouncil})`
        : "Details withheld until verified",
    },
    { label: "GSTIN", value: licence && settings.gstin ? settings.gstin : "Not published" },
  ];

  return (
    <div className="pb-24 sm:pb-32">
      <div className="container-wide">
        <PageHeader
          eyebrow="The pharmacy"
          title="Care is in the details."
          lead="Medicart is a retail pharmacy with the manners of a private practice: calm, precise, and honest about what a pharmacy may and may not do online."
        />
      </div>

      <div className="container-wide mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="img-zoom relative aspect-[16/10]" data-reveal="clip">
            <Image
              src={STILLS.dispensaryWide.src}
              alt={STILLS.dispensaryWide.alt}
              fill
              preload
              sizes="(min-width: 1024px) 56vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-5 lg:pt-6">
          <p className="display-sm font-serif text-forest" data-reveal="up">
            Healthcare should feel thoughtful, accessible and personal.
          </p>
          <div className="mt-6 space-y-5 text-sm leading-7 text-mute" data-reveal="up">
            <p>
              The range is kept deliberately clear, so the right thing is easy to find.
              Questions are welcome, and answered in plain language.
            </p>
            <p>
              Online, the pharmacy works enquiry-first. Everyday items can be added to an
              enquiry; prescription medicines are handled only against a valid
              prescription, after review by a registered pharmacist.
            </p>
          </div>
          <Link
            href="/contact"
            className="link-line mt-8 text-[0.8125rem] font-semibold tracking-wide text-emerald"
          >
            Visit and contact
            <IconArrow size={16} />
          </Link>
        </div>
      </div>

      <section className="container-wide mt-20 sm:mt-28" aria-labelledby="identity-heading">
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-brass-ink">Legal identity</p>
            <h2 id="identity-heading" className="display-md mt-4 text-forest">
              Who you are dealing with.
            </h2>
          </div>
          <div className="lg:col-span-8">
            <dl className="border-t border-ink/12 text-sm">
              {identity.map((item) => (
                <div
                  key={item.label}
                  className="grid gap-1 border-b border-ink/12 py-4 sm:grid-cols-[13rem_1fr] sm:gap-6"
                >
                  <dt className="text-mute">{item.label}</dt>
                  <dd className="text-ink">{item.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8">
              <Notice>
                This website is not described as government-approved or legally certified.
                Licence and registration fields are completed from the pharmacy&rsquo;s own
                State Licensing Authority documents, and stay unpublished until verified.
              </Notice>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
