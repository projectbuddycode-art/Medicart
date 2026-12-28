import Image from "next/image";
import { Notice } from "@/components/ui";

export const metadata = { title: "Healthcare services" };

const items = [
  {
    title: "Lab Tests",
    image: "/images/services/lab.jpg",
    text: "Sample collection or partner diagnostics may be offered only after the client confirms the arrangement. Medicart does not claim an in-house clinical laboratory.",
  },
  {
    title: "Healthcare Consultations",
    image: "/images/services/pharmacist.jpg",
    text: "A pharmacist can discuss product suitability. This is not a telemedicine practice of the pharmacy unless a separate, verified clinical arrangement exists.",
  },
  {
    title: "Health Monitoring Devices",
    image: "/images/services/devices.jpg",
    text: "Home devices from the catalogue. Readings are not interpreted as a diagnosis by this website.",
  },
  {
    title: "Personal Healthcare Assistance",
    image: "/images/services/assistance.jpg",
    text: "Staff will help with product enquiries, prescription uploads and locality questions during published hours.",
  },
];

export default function ServicesPage() {
  return (
    <div className="container-wide py-14">
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold">Around the counter</p>
      <h1 className="mt-2 font-serif text-4xl text-emerald">Healthcare services</h1>
      <div className="mt-6 max-w-2xl">
        <Notice>
          These sections describe possible adjacent services. They do not imply that
          the pharmacy currently provides medical treatment, diagnostics or
          consultations unless verified by the client.
        </Notice>
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {items.map((item) => (
          <article key={item.title} className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink/8">
            <div className="relative h-52">
              <Image src={item.image} alt="" fill className="object-cover" />
            </div>
            <div className="p-6">
              <h2 className="font-serif text-2xl text-emerald">{item.title}</h2>
              <p className="mt-2 text-sm leading-7 text-mute">{item.text}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
