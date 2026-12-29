import Image from "next/image";
import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { ContactValue, Notice, PageHeader } from "@/components/ui";
import { getSettings } from "@/lib/data";
import { STILLS } from "@/lib/media";

export const metadata = {
  title: "Visit and contact",
  description: "Where to find Medicart, when the counter is open, and who to contact.",
};

const UNPUBLISHED = "To be published after verification";

export default async function ContactPage() {
  const settings = await getSettings();
  const verified = settings.licenceVerified;

  const groups = [
    {
      title: "The pharmacy",
      rows: [
        {
          label: "Address",
          value: verified
            ? `${settings.premisesAddress}, ${settings.city}, ${settings.state} ${settings.pincode}`
            : UNPUBLISHED,
        },
        { label: "Hours", value: settings.workingHours },
      ],
    },
    {
      title: "Support",
      rows: [
        { label: "Telephone", value: settings.supportPhone },
        { label: "Email", value: settings.supportEmail },
      ],
    },
    {
      title: "Complaints and grievances",
      rows: [
        { label: "Grievance officer", value: settings.grievanceOfficer },
        { label: "Email", value: settings.grievanceEmail },
        { label: "Privacy requests", value: settings.privacyContact },
      ],
    },
  ];

  return (
    <div className="container-wide pb-24 sm:pb-32">
      <PageHeader
        eyebrow="Visit our pharmacy"
        title="Better care begins here."
        lead="Come to the counter, or write to us. For a prescription, use the prescription form so it reaches the pharmacist directly."
      />

      <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {groups.map((group) => (
            <section key={group.title} className="mb-12 last:mb-0">
              <h2 className="display-sm text-forest">{group.title}</h2>
              <dl className="mt-5 border-t border-ink/12 text-sm">
                {group.rows.map((row) => (
                  <div
                    key={row.label}
                    className="grid gap-1 border-b border-ink/12 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6"
                  >
                    <dt className="text-mute">{row.label}</dt>
                    <dd className="break-words text-ink">
                      <ContactValue value={row.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}

          {settings.demoMode ? (
            <div className="mt-10">
              <Notice>
                Contact details on this page are placeholders until the pharmacy confirms
                them. Demonstration inboxes are not monitored patient lines.
              </Notice>
            </div>
          ) : null}

          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link href="/prescription" className="btn btn-emerald">
              Submit a prescription
              <IconArrow size={16} className="btn-arrow" />
            </Link>
            <Link
              href="/legal/grievance"
              className="link-line text-[0.8125rem] font-semibold tracking-wide text-emerald"
            >
              Grievance redressal policy
            </Link>
          </div>
        </div>

        <div className="order-first lg:order-none lg:col-span-5">
          <div className="arch relative aspect-[4/5]" data-reveal="clip">
            <Image
              src={STILLS.eveningEntrance.src}
              alt={STILLS.eveningEntrance.alt}
              fill
              sizes="(min-width: 1024px) 86vw, 220vw"
              className="object-cover object-[86%_50%]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
