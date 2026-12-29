import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { ChapterRail } from "@/components/experience/chapter-rail";
import { Collection, CollectionFallback } from "@/components/experience/collection";
import { Experience, ExperienceFallback } from "@/components/experience/experience";
import { HeroFilm } from "@/components/experience/hero-film";
import { People, PeopleFallback } from "@/components/experience/people";
import { Philosophy } from "@/components/experience/philosophy";
import { Visit, VisitFallback } from "@/components/experience/visit";

export const metadata = {
  title: { absolute: "Medicart — The art of better care" },
  description:
    "Step inside Medicart: a considered pharmacy for everyday wellbeing, with prescriptions reviewed by a registered pharmacist.",
};

/**
 * The home page is one continuous walk through the pharmacy:
 *   01 Enter / 02 Inside   HeroFilm (scroll-driven film)
 *   Philosophy             editorial, slides over the film
 *   03 Explore             Collection (walk along the shelving wall)
 *   04 The pharmacist      People (the handover, scrubbed)
 *   05 The experience      Experience (search, pathways, products)
 *   Visit                  closing chapter
 */
export default async function HomePage() {
  "use cache";
  cacheLife("hours");
  return (
    <>
      <HeroFilm />
      <Philosophy />
      <Suspense fallback={<CollectionFallback />}>
        <Collection />
      </Suspense>
      <Suspense fallback={<PeopleFallback />}>
        <People />
      </Suspense>
      <Suspense fallback={<ExperienceFallback />}>
        <Experience />
      </Suspense>
      <Suspense fallback={<VisitFallback />}>
        <Visit />
      </Suspense>
      <ChapterRail />
    </>
  );
}
