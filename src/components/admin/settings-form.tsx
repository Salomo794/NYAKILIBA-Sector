import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { SiteSettings } from "@/lib/settings";
import { AdminForm } from "@/components/admin/admin-form";
import { FormField } from "@/components/admin/admin-fields";
import { updateSettingsAction } from "@/actions/admin";

export function SettingsForm({
  locale,
  csrf,
  messages,
  settings,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  settings: SiteSettings;
}) {
  return (
    <AdminForm action={updateSettingsAction} submitLabel={messages["admin.saveChanges"]}>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="settings-contactEmail"
          name="contactEmail"
          type="email"
          label={messages["admin.contactEmail"]}
          defaultValue={settings.contactEmail}
        />
        <FormField
          id="settings-contactPhone"
          name="contactPhone"
          type="tel"
          label={messages["admin.contactPhone"]}
          defaultValue={settings.contactPhone}
        />
        <FormField
          id="settings-contactPhoneInternational"
          name="contactPhoneInternational"
          type="tel"
          label={messages["admin.contactPhoneInternational"]}
          defaultValue={settings.contactPhoneInternational}
          help="+250 787 474 591"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <FormField
          id="settings-addressRw"
          name="addressRw"
          label={messages["admin.addressRw"]}
          defaultValue={settings.address.rw}
        />
        <FormField
          id="settings-addressEn"
          name="addressEn"
          label={messages["admin.addressEn"]}
          defaultValue={settings.address.en}
        />
        <FormField
          id="settings-addressFr"
          name="addressFr"
          label={messages["admin.addressFr"]}
          defaultValue={settings.address.fr}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <FormField
          id="settings-hoursRw"
          name="hoursRw"
          label={messages["admin.hoursRw"]}
          defaultValue={settings.hours.rw}
        />
        <FormField
          id="settings-hoursEn"
          name="hoursEn"
          label={messages["admin.hoursEn"]}
          defaultValue={settings.hours.en}
        />
        <FormField
          id="settings-hoursFr"
          name="hoursFr"
          label={messages["admin.hoursFr"]}
          defaultValue={settings.hours.fr}
        />
      </div>

      <FormField
        id="settings-mapUrl"
        name="mapUrl"
        type="url"
        label={messages["admin.mapUrl"]}
        defaultValue={settings.mapUrl}
        help="https://..."
      />

      <fieldset className="space-y-4">
        <legend className="text-sm font-bold uppercase tracking-wide text-slate-500">
          {messages["admin.socialLinks"]}
        </legend>
        <p className="text-xs text-slate-500">{messages["admin.socialHelp"]}</p>
        <FormField
          id="settings-socialInstagram"
          name="socialInstagram"
          type="url"
          label={messages["social.instagram"]}
          defaultValue={settings.social.instagram}
          help="https://..."
        />
        <FormField
          id="settings-socialFacebook"
          name="socialFacebook"
          type="url"
          label={messages["social.facebook"]}
          defaultValue={settings.social.facebook}
          help="https://..."
        />
        <FormField
          id="settings-socialX"
          name="socialX"
          type="url"
          label={messages["social.x"]}
          defaultValue={settings.social.x}
          help="https://..."
        />
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <FormField
          id="settings-statsPopulation"
          name="statsPopulation"
          label={messages["admin.statsPopulation"]}
          defaultValue={settings.stats.population}
        />
        <FormField
          id="settings-statsCells"
          name="statsCells"
          label={messages["admin.statsCells"]}
          defaultValue={settings.stats.cells}
        />
        <FormField
          id="settings-statsVillages"
          name="statsVillages"
          label={messages["admin.statsVillages"]}
          defaultValue={settings.stats.villages}
        />
        <FormField
          id="settings-lastUpdated"
          name="lastUpdated"
          label={messages["admin.lastUpdated"]}
          defaultValue={settings.lastUpdated}
        />
      </div>
    </AdminForm>
  );
}
