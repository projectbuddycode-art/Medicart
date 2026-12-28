import { getSettings } from "@/lib/data";
import { Notice } from "@/components/ui";

export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <div className="container-page py-14">
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold">Assistance</p>
      <h1 className="mt-2 font-serif text-4xl text-emerald">Contact</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-ink/8 bg-white p-6">
          <h2 className="font-serif text-2xl text-emerald">Support</h2>
          <p className="mt-3 text-sm leading-7 text-mute">
            {settings.supportEmail}
            <br />
            {settings.supportPhone}
            <br />
            Hours: {settings.workingHours}
          </p>
        </div>
        <div className="rounded-2xl border border-ink/8 bg-white p-6">
          <h2 className="font-serif text-2xl text-emerald">Grievance</h2>
          <p className="mt-3 text-sm leading-7 text-mute">
            Officer: {settings.grievanceOfficer}
            <br />
            {settings.grievanceEmail}
          </p>
        </div>
      </div>
      <div className="mt-8 max-w-2xl">
        <Notice>
          Phone numbers and officer names remain placeholders until the client
          confirms them. Do not treat demonstration inboxes as live patient lines.
        </Notice>
      </div>
    </div>
  );
}
