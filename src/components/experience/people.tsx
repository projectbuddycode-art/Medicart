import { getSettings } from "@/lib/data";
import { PeopleScene } from "./people-scene";

const UNPUBLISHED = "Published after verification";

/**
 * Scene 04. Pharmacist details come from pharmacy settings and are shown only
 * once an administrator has marked them as verified; until then the page says
 * so plainly rather than showing a placeholder name.
 */
export async function People() {
  const settings = await getSettings();
  const verified = settings.pharmacistVerified;
  return (
    <PeopleScene
      verified={verified}
      details={[
        {
          label: "Registered pharmacist",
          value: verified ? settings.pharmacistName : UNPUBLISHED,
        },
        {
          label: "Registration",
          value: verified
            ? `${settings.pharmacistRegNo} · ${settings.pharmacistRegCouncil}`
            : UNPUBLISHED,
        },
        { label: "At the counter", value: settings.workingHours || "Hours published after confirmation" },
      ]}
    />
  );
}

export function PeopleFallback() {
  return <div className="min-h-[100svh] bg-ivory" aria-hidden />;
}
