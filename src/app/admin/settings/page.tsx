import { getSettings } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { canManageSettings } from "@/lib/permissions";
import { SettingsForm } from "@/components/admin/settings-form";
import { Notice } from "@/components/ui";

export default async function SettingsPage() {
  const user = await requireAdmin();
  const settings = await getSettings();
  return (
    <div>
      <h1 className="font-serif text-4xl text-emerald">Pharmacy settings</h1>
      <p className="mt-2 max-w-2xl text-sm text-mute">
        Legal identity, licence and pharmacist fields stay unpublished as verified
        facts until the corresponding verification flags are set.
      </p>
      <div className="mt-6">
        {canManageSettings(user.role) ? (
          <SettingsForm settings={settings} />
        ) : (
          <Notice>Only the owner can change these settings.</Notice>
        )}
      </div>
    </div>
  );
}
