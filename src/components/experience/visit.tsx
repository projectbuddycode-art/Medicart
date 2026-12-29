import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { getSettings } from "@/lib/data";
import { STILLS } from "@/lib/media";
import { ContactValue } from "@/components/ui";
import { DepthPhoto } from "./depth-photo";

const UNPUBLISHED = "To be published after verification";

/**
 * Closing chapter. Address and licence appear only when the pharmacy's
 * details have been verified in settings; otherwise the page says so.
 */
export async function Visit() {
  const settings = await getSettings();
  const verified = settings.licenceVerified;

  const facts = [
    {
      label: "Address",
      value: verified
        ? `${settings.premisesAddress}, ${settings.city}, ${settings.state} ${settings.pincode}`
        : UNPUBLISHED,
    },
    { label: "Hours", value: settings.workingHours },
    { label: "Telephone", value: settings.supportPhone },
    { label: "Email", value: settings.supportEmail },
  ];

  return (
    <section id="visit" className="relative isolate overflow-hidden bg-deep text-ivory" aria-labelledby="visit-heading">
      <div className="absolute inset-0 -z-10 max-md:bottom-auto max-md:h-[74svh]">
        <DepthPhoto
          still={STILLS.eveningEntrance}
          focus={0.84}
          sizes="100vw"
          className="h-full w-full"
          strength={0.5}
          dolly={0.3}
          eager
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,47,41,0.62)_0%,rgba(3,47,41,0.3)_45%,rgba(3,47,41,0)_78%),linear-gradient(0deg,rgba(3,47,41,0.94)_0%,rgba(3,47,41,0.55)_28%,rgba(3,47,41,0)_55%)] max-md:bg-[linear-gradient(0deg,rgb(3,47,41)_0%,rgba(3,47,41,0.6)_22%,rgba(3,47,41,0)_50%)]" />
      </div>

      <div className="visit-panel container-wide flex min-h-[100svh] flex-col justify-end pb-14 pt-[58svh] sm:pb-20 md:pt-[calc(var(--header-h)+5rem)]">
        <p className="eyebrow text-brass" data-reveal="up">
          Visit our pharmacy
        </p>
        <h2 id="visit-heading" className="display-xl mt-6 text-ivory" data-reveal="lines">
          <span className="line" style={{ "--i": 0 } as React.CSSProperties}>
            <span>Better care</span>
          </span>
          <span className="line" style={{ "--i": 1 } as React.CSSProperties}>
            <span className="italic text-brass">begins here.</span>
          </span>
        </h2>

        <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4" data-reveal="up" style={{ "--i": 2 } as React.CSSProperties}>
          <Link href="/contact" className="btn btn-brass">
            Plan a visit
            <IconArrow size={16} className="btn-arrow" />
          </Link>
          <Link href="/prescription" className="link-line text-[0.8125rem] font-medium tracking-wide text-ivory">
            Submit a prescription
          </Link>
        </div>

        <dl className="mt-14 grid gap-x-10 gap-y-7 border-t border-ivory/18 pt-8 text-sm sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {facts.map((fact, index) => (
            <div key={fact.label} data-reveal="up" style={{ "--i": index } as React.CSSProperties}>
              <dt className="eyebrow text-brass">{fact.label}</dt>
              <dd className="mt-2.5 max-w-[30ch] leading-6 text-ivory/85">
                <ContactValue value={fact.value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function VisitFallback() {
  return <div className="min-h-[100svh] bg-deep" aria-hidden />;
}
