import Image from "next/image";
import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { Notice, PageHeader } from "@/components/ui";
import { STILLS } from "@/lib/media";

export const metadata = {
  title: "Services",
  description: "Services around the Medicart counter, described conservatively until confirmed by the pharmacy.",
};

const items = [
  {
    title: "Personal healthcare assistance",
    image: STILLS.pathwayAsk.src,
    text: "Staff will help with product enquiries, prescription uploads and locality questions during published hours.",
    href: "/contact",
    action: "Contact the pharmacy",
  },
  {
    title: "Pharmacist conversations",
    image: STILLS.pathwayPrescription.src,
    text: "A pharmacist can discuss product suitability. This is not a telemedicine practice of the pharmacy unless a separate, verified clinical arrangement exists.",
    href: "/prescription",
    action: "Submit a prescription",
  },
  {
    title: "Health monitoring devices",
    image: "/images/niches/devices.webp",
    text: "Home devices from the catalogue. Readings are not interpreted as a diagnosis by this website.",
    href: "/products?category=medical-devices",
    action: "View medical devices",
  },
  {
    title: "Collection and delivery",
    image: STILLS.serviceDelivery.src,
    text: "Collection at the counter is arranged when the pharmacy replies to an enquiry. Local delivery will be offered only once the pharmacy has confirmed its area, timings and restrictions; it cannot be booked through this website today.",
    href: "/legal/shipping",
    action: "Read the delivery policy",
  },
  {
    title: "Lab tests",
    image: STILLS.shelvesWide.src,
    text: "Sample collection or partner diagnostics may be offered only after the pharmacy confirms the arrangement. Medicart does not claim an in-house clinical laboratory.",
    href: "/contact",
    action: "Ask about availability",
  },
];

export default function ServicesPage() {
  return (
    <div className="services-page container-wide pb-24 sm:pb-32">
      <PageHeader
        eyebrow="Around the counter"
        title="A human touch to healthcare."
        lead="What the pharmacy can help with beyond the shelves."
      >
        <div className="mt-8 max-w-2xl">
          <Notice>
            These describe possible adjacent services. They do not imply that the pharmacy
            currently provides medical treatment, diagnostics or consultations unless
            confirmed by the pharmacy.
          </Notice>
        </div>
      </PageHeader>

      <ul>
        {items.map((item, index) => (
          <li
            key={item.title}
            className="group grid items-center gap-x-16 gap-y-7 border-b border-ink/12 py-12 md:grid-cols-2 lg:py-16"
          >
            <div className={index % 2 ? "md:order-2" : undefined}>
              <div className="img-zoom relative aspect-[16/9]" data-reveal="clip">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 46vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div>
              <p className="eyebrow text-brass-ink" data-reveal="up">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="display-md mt-4 text-forest" data-reveal="up">
                {item.title}
              </h2>
              <p className="mt-5 max-w-[46ch] text-sm leading-7 text-mute" data-reveal="up">
                {item.text}
              </p>
              <Link
                href={item.href}
                className="link-line mt-7 text-[0.8125rem] font-semibold tracking-wide text-emerald"
              >
                {item.action}
                <IconArrow size={16} />
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
