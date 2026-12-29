# Asset manifest

Every picture and film on the site is a local file. Nothing is loaded from an
external image service. Rebuild all of them from `assets-source/` with
`npm run media:build` (add `-- --stills` to skip the film encodes).

## Origin of each group

| Group | Origin | Status |
| --- | --- | --- |
| Film and film stills | Supplied by the client (`medicart-film-original.mp4`, 30 frames) | Client asset. The film carries a small generator mark at bottom right. |
| Generated photography | AI-generated for this project, using the supplied film as the visual reference | Illustrative. It does not show the client's real premises, staff, customers or stock. |
| Product and service photographs (JPG) | Carried over from the original project | Illustrative. Origin and licence to be confirmed by the client. |

**Before launch:** replace illustrative people, premises and product pictures
with real photographs wherever a customer could take them as fact.

## Film: `public/media/film`

| File | Used for |
| --- | --- |
| `medicart-film-1080.mp4`, `medicart-film-720.mp4` | Hero and People on wide screens, driven by scroll |
| `medicart-film-portrait.mp4` | The same scenes on phones and upright tablets |

## Stills: `public/media/stills`

Paths, sizes and alt text live in `src/lib/media.ts`.

| File | Source | Where it appears | Depth map |
| --- | --- | --- | --- |
| `counter-wide`, `counter-portrait` | Film | Hero poster, social sharing image | |
| `arch-portrait` | Film | Home, Philosophy | Yes |
| `counter-depth` | Film | The Pharmacy page | Yes |
| `handover-start-wide`, `handover-start-portrait` | Film | Home, People (before the film loads) | |
| `handover-portrait` | Film | Home, People (reduced motion); Prescription page | |
| `shelving-wall` | Generated | Home, Collection backdrop | Yes |
| `evening-entrance` | Generated | Home, Visit; Contact page; 404 page | Yes |
| `pathway-discover`, `pathway-ask`, `pathway-prescription` | Generated | Home, Experience | |
| `service-delivery` | Generated | Services, Collection and delivery | |

## Ranges: `public/images/niches`

All generated. Set per category in the database, so they can be changed in the
admin area: `personal-care`, `vitamins`, `fitness`, `diabetes`, `first-aid`,
`ayurveda`, `digestive`, `baby`, `devices`, `prescription`. `essentials` is used
for the "Healthcare Essentials" niche, the empty basket, and as the default for
new categories. `prescription` also appears in Philosophy.

## Products: `public/images/products`

| File | Source | Product |
| --- | --- | --- |
| `face-serum.webp` | Generated | Hydrating Face Serum |
| `multivitamin.webp` | Generated | Adult Multivitamin |
| `omega.webp`, `protein.webp`, `firstaid.webp`, `oximeter.webp`, `ayurveda-oil.webp` | Generated | Matching marble stills for those demonstration listings |
| `prescription-record.webp` | Generated | Schedule H, H1 and X demonstration records. Deliberately shared: a blank sealed carton, because these records are not real medicines. |
| Remaining `.jpg` files | Original project | One product each |

## Services: `public/images/services`

The Services page now uses the cinematic stills and range photography already on the site. The original `assistance`, `pharmacist`, `devices` and `lab` JPGs remain in the folder and are no longer shown.

## Archive: `assets-source/legacy`

Retired originals (white studio category photographs, courier hero). Not served.
