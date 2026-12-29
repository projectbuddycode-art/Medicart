import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: "Medicart — The art of better care",
    template: "%s · Medicart",
  },
  description:
    "Medicart is a modern pharmacy for everyday wellbeing. Browse the collection, send an enquiry, or submit a prescription for pharmacist review. Online dispensing stays disabled until licensing is verified.",
  openGraph: {
    title: "Medicart — The art of better care",
    description:
      "A modern pharmacy for everyday wellbeing, with pharmacist-reviewed prescriptions and enquiry-first medicine workflows.",
    type: "website",
    locale: "en_IN",
    images: [{ url: "/media/stills/counter-wide.webp", width: 1920, height: 1080 }],
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#032F29",
  colorScheme: "light",
};

/**
 * Runs before first paint.
 *
 * - Adds `html.js`, which is what allows CSS to hide content that will be
 *   revealed on scroll. Without scripts, nothing is ever hidden.
 * - On a direct landing on the home page, with motion welcome, marks the
 *   entrance sequence as pending so the doorway is closed from the very first
 *   frame instead of snapping shut after hydration.
 */
const BOOT = `(function(){var d=document.documentElement;d.classList.add("js");try{if(location.pathname==="/"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.setAttribute("data-intro","active")}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${manrope.variable} ${cormorant.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans">
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        {children}
      </body>
    </html>
  );
}
