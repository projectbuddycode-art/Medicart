import { getSettings } from "@/lib/data";
import { Notice } from "@/components/ui";

export const metadata = { title: "About the pharmacy" };

export default async function AboutPage() {
  const settings = await getSettings();
  return (
    <div className="container-page py-14">
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold">The pharmacy</p>
      <h1 className="mt-2 font-serif text-4xl text-emerald">About Medicart</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-mute">
        Medicart is a custom digital storefront for a retail medical store. It is
        built to feel like a private healthcare house: calm, precise, and honest
        about what a pharmacy may and may not do online.
      </p>
      <div className="mt-8 max-w-2xl space-y-4 text-sm leading-7 text-ink/80">
        <p>
          Trading name: {settings.tradingName}. Legal name: {settings.legalName}.
        </p>
        <p>
          Licensed premises: {settings.licenceVerified ? settings.premisesAddress : "pending client verification"}.
        </p>
        <p>
          Drug licence: {settings.licenceVerified ? `${settings.drugLicenceNumber} (validity ${settings.drugLicenceValidity})` : "not published pending a verified licence copy"}.
        </p>
        <p>
          Pharmacist: {settings.pharmacistVerified ? `${settings.pharmacistName}, ${settings.pharmacistRegNo}` : "details withheld until verified"}.
        </p>
      </div>
      <div className="mt-8 max-w-2xl">
        <Notice>
          This website is not described as government-approved or legally certified.
          Configurable fields must be completed from the client&apos;s actual State
          Licensing Authority documents before public launch.
        </Notice>
      </div>
    </div>
  );
}
