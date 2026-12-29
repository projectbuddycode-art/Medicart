import { Suspense } from "react";
import { RevealObserver } from "@/components/experience/reveal-observer";
import { StorefrontFooter, StorefrontHeader } from "@/components/storefront/chrome";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ivory focus:px-4 focus:py-3 focus:text-sm focus:text-ink"
      >
        Skip to content
      </a>
      <Suspense fallback={null}>
        <StorefrontHeader />
      </Suspense>
      <div className="header-spacer" aria-hidden />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Suspense fallback={null}>
        <StorefrontFooter />
      </Suspense>
      <Suspense fallback={null}>
        <RevealObserver />
      </Suspense>
    </>
  );
}
