import { Suspense } from "react";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { getCategories, getSettings } from "@/lib/data";
import { getBasketItems } from "@/lib/basket";
import { getCurrentUser } from "@/lib/session";
import { HeaderClient, HeaderTools } from "./header";
import { Logo } from "@/components/logo";
import { ContactValue } from "@/components/ui";

async function HeaderSession() {
  const user = await getCurrentUser();
  const basket = await getBasketItems();
  return (
    <HeaderTools
      name={user?.name}
      role={user?.role}
      count={basket.reduce((sum, item) => sum + item.quantity, 0)}
    />
  );
}

export async function StorefrontHeader() {
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  return (
    <HeaderClient
      notice={settings.announcementText}
      categories={categories
        .filter((category) => category.slug !== "prescription-medicines")
        .map((category) => ({ slug: category.slug, name: category.name }))}
      tools={
        <Suspense fallback={<div className="h-11 w-11" aria-hidden />}>
          <HeaderSession />
        </Suspense>
      }
    />
  );
}

async function getYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const PENDING = "Pending verification";

export async function StorefrontFooter() {
  const [settings, year] = await Promise.all([getSettings(), getYear()]);
  const licence = settings.licenceVerified;
  const pharmacist = settings.pharmacistVerified;

  // Statutory identity. Values appear only once the matching verification
  // flag has been set by an administrator; nothing here is ever invented.
  const identity = [
    { label: "Legal name", value: licence ? settings.legalName : PENDING },
    { label: "Retail drug licence", value: licence ? settings.drugLicenceNumber : "Not published — awaiting verified licence copy" },
    { label: "Licence validity", value: licence ? settings.drugLicenceValidity : PENDING },
    {
      label: "Registered pharmacist",
      value: pharmacist ? settings.pharmacistName : PENDING,
    },
    {
      label: "Pharmacist registration",
      value: pharmacist
        ? `${settings.pharmacistRegNo} · ${settings.pharmacistRegCouncil}`
        : PENDING,
    },
    { label: "GSTIN", value: licence && settings.gstin ? settings.gstin : "Not published" },
    { label: "Grievance officer", value: settings.grievanceOfficer },
    { label: "Grievance email", value: settings.grievanceEmail },
  ];

  const columns = [
    {
      title: "The pharmacy",
      links: [
        { href: "/products", label: "The Collection" },
        { href: "/prescription", label: "Submit a prescription" },
        { href: "/enquiry", label: "Enquiry basket" },
        { href: "/services", label: "Services" },
        { href: "/about", label: "About Medicart" },
        { href: "/contact", label: "Visit and contact" },
      ],
    },
    {
      title: "Policies",
      links: [
        { href: "/legal/privacy", label: "Privacy Policy" },
        { href: "/legal/terms", label: "Terms and Conditions" },
        { href: "/legal/prescription-policy", label: "Prescription Policy" },
        { href: "/legal/refund", label: "Refund and Cancellation" },
        { href: "/legal/shipping", label: "Shipping and Delivery" },
        { href: "/legal/grievance", label: "Grievance Redressal" },
      ],
    },
  ];

  return (
    <footer className="mt-auto bg-deep text-ivory">
      <div className="container-wide pb-10 pt-16 sm:pt-24">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-10">
          <div className="col-span-2 lg:col-span-5">
            <Logo light />
            <p className="display-md mt-8 font-serif text-ivory">
              The art of <span className="block italic text-brass">better care.</span>
            </p>
          </div>

          <div className="col-span-2 lg:col-span-3">
            <h2 className="eyebrow font-sans text-brass">Visit</h2>
            <dl className="mt-5 space-y-4 text-sm leading-6 text-ivory/75">
              <div>
                <dt className="sr-only">Address</dt>
                <dd>
                  {licence
                    ? `${settings.premisesAddress}, ${settings.city}, ${settings.state} ${settings.pincode}`
                    : "Licensed premises address to be published after verification."}
                </dd>
              </div>
              <div>
                <dt className="sr-only">Hours</dt>
                <dd>{settings.workingHours}</dd>
              </div>
              <div>
                <dt className="sr-only">Contact</dt>
                <dd>
                  <ContactValue value={settings.supportPhone} />
                  <br />
                  <ContactValue value={settings.supportEmail} />
                </dd>
              </div>
            </dl>
          </div>

          {columns.map((column) => (
            <div key={column.title} className="lg:col-span-2">
              <h2 className="eyebrow font-sans text-brass">{column.title}</h2>
              <ul className="mt-5 space-y-1 text-sm text-ivory/75">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-block py-1 transition-colors hover:text-brass">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <section className="mt-16 border-t border-ivory/14 pt-8" aria-labelledby="regulatory-heading">
          <h2 id="regulatory-heading" className="eyebrow font-sans text-brass">
            Regulatory information
          </h2>
          <dl className="mt-6 grid gap-x-10 gap-y-5 text-[0.8125rem] leading-6 grid-cols-2 lg:grid-cols-4">
            {identity.map((item) => (
              <div key={item.label} className="last:col-span-2 lg:last:col-span-1">
                <dt className="text-ivory/65">{item.label}</dt>
                <dd className="break-words text-ivory/90">
                  <ContactValue value={item.value} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 max-w-3xl text-xs leading-5 text-ivory/70">
            {settings.onlineDispensingEnabled
              ? "Prescription medicines are supplied only against a valid prescription after review by a registered pharmacist."
              : "Online dispensing is disabled. Medicines classified under Schedule H, H1 or X are not sold through this website; a prescription upload is a request for pharmacist review, not an order."}
          </p>
        </section>

        <div className="mt-10 flex flex-col gap-3 border-t border-ivory/14 pt-6 text-xs text-ivory/65 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.tradingName}.
            {settings.demoMode ? " Demonstration storefront with illustrative catalogue data." : ""}
          </p>
          <Link href="/login" className="transition-colors hover:text-brass">
            Staff sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}
