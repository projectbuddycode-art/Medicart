import Image from "next/image";
import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { STILLS } from "@/lib/media";
import { DepthPhoto } from "./depth-photo";

const PRINCIPLES = [
  {
    title: "Thoughtful",
    text: "A considered range, arranged so the right thing is easy to find.",
  },
  {
    title: "Accessible",
    text: "Clear information, plain language, and a pharmacist you can ask.",
  },
  {
    title: "Personal",
    text: "Every enquiry and every prescription is read by a person at the pharmacy.",
  },
];

/**
 * Editorial chapter 01. Slides up over the pinned film, so the first thing
 * the visitor reads after the walk inside is the idea behind the room.
 */
export function Philosophy() {
  return (
    <section
      id="philosophy"
      className="over-film on-light bg-ivory text-ink"
      aria-labelledby="philosophy-heading"
    >
      <div className="container-wide section-pad">
        <div className="flex items-baseline justify-between border-b border-ink/12 pb-5">
          <p className="eyebrow text-brass-ink" data-reveal="up">
            Our philosophy
          </p>
          <p className="eyebrow text-mute" data-reveal="up" aria-hidden="true">
            01
          </p>
        </div>

        <div className="mt-12 grid gap-y-14 lg:mt-20 lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-7 lg:pb-24">
            <h2
              id="philosophy-heading"
              className="display-xl text-forest"
              data-reveal="lines"
            >
              <span className="line" style={{ "--i": 0 } as React.CSSProperties}>
                <span>Care is in</span>
              </span>
              <span className="line" style={{ "--i": 1 } as React.CSSProperties}>
                <span className="italic">the details.</span>
              </span>
            </h2>

            <div className="mt-12 grid gap-10 sm:grid-cols-12 lg:mt-24">
              <div className="sm:col-span-7 lg:col-span-6 lg:col-start-1">
                <p className="display-sm font-serif text-forest" data-reveal="up">
                  Healthcare should feel thoughtful, accessible and personal.
                </p>
                <p
                  className="lead mt-6 text-mute"
                  data-reveal="up"
                  style={{ "--i": 1 } as React.CSSProperties}
                >
                  A good pharmacy is measured in small things: the question
                  asked before a product is handed over, the label read twice,
                  the time taken to explain. Medicart is built around those
                  moments, at the counter and here.
                </p>
                <Link
                  href="/about"
                  className="link-line mt-9 text-[0.8125rem] font-semibold tracking-wide text-emerald"
                  data-reveal="up"
                  style={{ "--i": 2 } as React.CSSProperties}
                >
                  About the pharmacy
                  <IconArrow size={16} />
                </Link>
              </div>
              <figure className="sm:col-span-5 lg:col-span-5 lg:col-start-8 lg:mt-20">
                <div className="img-zoom relative aspect-[4/3] sm:aspect-[4/5]" data-reveal="clip">
                  <Image
                    src="/images/niches/prescription.webp"
                    alt="A dark green cabinet of small drawers with brass handles and a lock, a blank sheet of paper and a pen on the marble ledge."
                    fill
                    sizes="(min-width: 1024px) 22vw, (min-width: 640px) 38vw, 100vw"
                    className="object-cover object-[50%_62%]"
                  />
                </div>
                <figcaption className="eyebrow mt-4 text-mute">Kept in order</figcaption>
              </figure>
            </div>
          </div>

          <figure className="lg:col-span-5">
            <div data-reveal="clip" className="arch">
              <DepthPhoto
                still={STILLS.archPortrait}
                sizes="(min-width: 1024px) 38vw, 100vw"
                className="aspect-[7/10] w-full"
                strength={0.5}
                dolly={0.34}
              />
            </div>
            <figcaption className="mt-5 flex items-baseline justify-between gap-6">
              <span className="eyebrow text-mute">The dispensary</span>
              <span className="text-right text-[0.8125rem] leading-5 text-mute">
                Marble, brass and emerald, under warm light.
              </span>
            </figcaption>
          </figure>
        </div>

        <ul className="mt-16 grid border-t border-ink/12 sm:grid-cols-3 lg:mt-24">
          {PRINCIPLES.map((principle, index) => (
            <li
              key={principle.title}
              className="border-b border-ink/12 py-8 sm:border-b-0 sm:border-r sm:px-8 sm:first:pl-0 sm:last:border-r-0 sm:last:pr-0"
              data-reveal="up"
              style={{ "--i": index } as React.CSSProperties}
            >
              <p className="eyebrow text-brass-ink">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="display-sm mt-4 text-forest">{principle.title}</h3>
              <p className="mt-3 max-w-[34ch] text-sm leading-6 text-mute">{principle.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
