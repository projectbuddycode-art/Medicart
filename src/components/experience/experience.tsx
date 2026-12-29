import Image from "next/image";
import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { ProductCard } from "@/components/storefront/product-card";
import { SearchBox } from "@/components/storefront/search-box";
import { getFeaturedProducts, getSettings } from "@/lib/data";
import { STILLS } from "@/lib/media";

const PATHWAYS = [
  {
    title: "Discover",
    still: STILLS.pathwayDiscover,
    text: "Browse the catalogue by range, brand or need, with clear pack sizes and product information.",
    href: "/products",
    action: "Open the catalogue",
  },
  {
    title: "Ask",
    still: STILLS.pathwayAsk,
    text: "Add items to an enquiry basket. The pharmacy confirms availability and price before anything is arranged.",
    href: "/enquiry",
    action: "Your enquiry basket",
  },
  {
    title: "Prescriptions",
    still: STILLS.pathwayPrescription,
    text: "Upload a prescription for review by a registered pharmacist. An upload is a request, not an order.",
    href: "/prescription",
    action: "Submit a prescription",
  },
];

/** What the site does and does not do. Mirrors the rules enforced in code. */
const ASSURANCES = [
  {
    title: "Prescription medicines",
    text: "Schedule H, H1 and X medicines are never sold through an open basket. They need a valid prescription and a pharmacist’s review.",
  },
  {
    title: "Pharmacist review",
    text: "Every uploaded prescription waits in a review queue for a registered pharmacist. Nothing is approved automatically.",
  },
  {
    title: "Your information",
    text: "Prescription files are stored privately, outside public web space. Access is limited by role and recorded in an audit log.",
  },
  {
    title: "Licence details",
    text: "Licence and pharmacist registration details are published only once verified copies have been supplied.",
  },
];

/** Scene 05: the commerce layer, introduced in the same voice as the rest. */
export async function Experience() {
  const [featured, settings] = await Promise.all([getFeaturedProducts(), getSettings()]);
  const products = featured.slice(0, 4);
  const illustrative = settings.demoMode || products.some((product) => product.isDemonstration);

  return (
    <section id="experience" className="on-light bg-ivory text-ink" aria-labelledby="experience-heading">
      <div className="container-wide section-pad">
        <div className="flex items-baseline justify-between border-b border-ink/12 pb-5">
          <p className="eyebrow text-brass-ink" data-reveal="up">
            A better experience
          </p>
          <p className="eyebrow text-mute" data-reveal="up" aria-hidden="true">
            05
          </p>
        </div>

        <div className="mt-12 grid gap-y-10 lg:mt-16 lg:grid-cols-12 lg:gap-x-12">
          <h2
            id="experience-heading"
            className="display-lg text-forest lg:col-span-7"
            data-reveal="lines"
          >
            <span className="line" style={{ "--i": 0 } as React.CSSProperties}>
              <span>Your everyday healthcare,</span>
            </span>
            <span className="line" style={{ "--i": 1 } as React.CSSProperties}>
              <span className="italic">thoughtfully connected.</span>
            </span>
          </h2>
          <div className="lg:col-span-5 lg:pt-4" data-reveal="up" style={{ "--i": 2 } as React.CSSProperties}>
            <p className="eyebrow mb-3 text-mute">Search the collection</p>
            <SearchBox />
          </div>
        </div>

        <ol className="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-3 lg:mt-16 lg:gap-x-10">
          {PATHWAYS.map((pathway, index) => (
            <li
              key={pathway.title}
              className="group relative flex flex-col"
            >
              <div
                className="img-zoom relative aspect-[4/3] md:aspect-[4/5] lg:aspect-[4/3]"
                data-reveal="clip"
                style={{ "--i": index } as React.CSSProperties}
              >
                <Image
                  src={pathway.still.src}
                  alt={pathway.still.alt}
                  fill
                  sizes="(min-width: 768px) 31vw, 92vw"
                  className="object-cover"
                />
              </div>
              <h3 className="display-md mt-7 text-forest">{pathway.title}</h3>
              <p className="mb-6 mt-3 max-w-[38ch] text-sm leading-6 text-mute">{pathway.text}</p>
              <Link
                href={pathway.href}
                className="link-line mt-auto self-start text-[0.8125rem] font-semibold tracking-wide text-emerald before:absolute before:inset-x-0 before:-top-3 before:-bottom-2 before:content-['']"
              >
                {pathway.action}
                <IconArrow
                  size={16}
                  className="transition-transform duration-700 ease-luxe group-hover:translate-x-1.5"
                />
              </Link>
            </li>
          ))}
        </ol>

        {products.length ? (
          <div className="mt-20 lg:mt-28">
            <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-brass-ink" data-reveal="up">
                  From the shelves
                </p>
                <h3 className="display-md mt-4 text-forest" data-reveal="up">
                  A first look.
                </h3>
                {illustrative ? (
                  <p className="mt-4 max-w-xl text-[0.8125rem] leading-6 text-mute" data-reveal="up">
                    Demonstration catalogue. Products, prices and availability shown here
                    are illustrative until the pharmacy connects its own inventory.
                  </p>
                ) : null}
              </div>
              <Link href="/products" className="btn btn-outline flex-none self-start sm:self-auto">
                View the catalogue
                <IconArrow size={16} className="btn-arrow" />
              </Link>
            </div>
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="bg-forest text-ivory">
        <div className="container-wide py-16 sm:py-20">
          <p className="eyebrow text-brass" data-reveal="up">
            How this pharmacy works online
          </p>
          <dl className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {ASSURANCES.map((item, index) => (
              <div
                key={item.title}
                className="border-t border-brass/40 pt-5"
                data-reveal="up"
                style={{ "--i": index } as React.CSSProperties}
              >
                <dt className="font-serif text-[1.45rem] leading-tight">{item.title}</dt>
                <dd className="mt-3 text-[0.8125rem] leading-6 text-ivory/72">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function ExperienceFallback() {
  return <div className="min-h-[100svh] bg-ivory" aria-hidden />;
}
