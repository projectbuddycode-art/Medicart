import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { STILLS } from "@/lib/media";

export default function NotFound() {
  return (
    <div className="relative isolate flex min-h-[100svh] flex-1 flex-col bg-deep text-ivory">
      <Image
        src={STILLS.eveningEntrance.src}
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover object-[80%_50%] max-md:opacity-35"
      />
      <div className="container-wide flex h-[var(--header-h)] items-center">
        <Logo light />
      </div>
      <div className="container-wide flex flex-1 flex-col justify-center pb-24">
        <p className="eyebrow text-brass">404</p>
        <h1 className="display-lg mt-6 max-w-[14ch]">
          This page is not <span className="italic text-brass">on the floor.</span>
        </h1>
        <p className="mt-6 max-w-md text-sm leading-7 text-ivory/70">
          The address may have changed, or the product is no longer in the catalogue.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Link href="/" className="btn btn-brass">
            Return home
          </Link>
          <Link href="/products" className="link-line text-[0.8125rem] font-medium tracking-wide">
            Browse the collection
          </Link>
        </div>
      </div>
    </div>
  );
}
