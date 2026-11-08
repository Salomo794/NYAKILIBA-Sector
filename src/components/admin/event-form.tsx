import type { Event } from "@prisma/client";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { AdminForm } from "@/components/admin/admin-form";
import { FormField, LocalizedInputs } from "@/components/admin/admin-fields";
import { saveEventAction } from "@/actions/admin";
import { toDateTimeLocal } from "@/lib/utils";

export function EventForm({
  locale,
  csrf,
  messages,
  item,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  item?: Event | null;
}) {
  return (
    <AdminForm action={saveEventAction} submitLabel={messages["admin.saveChanges"]}>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      {item ? <input type="hidden" name="id" value={item.id} /> : null}

      <FormField
        id="event-slug"
        name="slug"
        label={messages["admin.slug"]}
        defaultValue={item?.slug}
        required
        placeholder="community-meeting"
      />

      <LocalizedInputs
        nameBase="title"
        labels={[messages["admin.titleEn"], messages["admin.titleRw"], messages["admin.titleFr"]]}
        values={{ en: item?.titleEn, rw: item?.titleRw, fr: item?.titleFr }}
      />
      <LocalizedInputs
        nameBase="description"
        labels={[
          messages["admin.descriptionEn"],
          messages["admin.descriptionRw"],
          messages["admin.descriptionFr"],
        ]}
        values={{ en: item?.descriptionEn, rw: item?.descriptionRw, fr: item?.descriptionFr }}
        multiline
        rows={5}
      />
      <LocalizedInputs
        nameBase="location"
        labels={[
          messages["admin.locationEn"],
          messages["admin.locationRw"],
          messages["admin.locationFr"],
        ]}
        values={{ en: item?.locationEn, rw: item?.locationRw, fr: item?.locationFr }}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="event-startsAt"
          name="startsAt"
          type="datetime-local"
          label={messages["admin.startsAt"]}
          defaultValue={toDateTimeLocal(item?.startsAt)}
          required
        />
        <FormField
          id="event-endsAt"
          name="endsAt"
          type="datetime-local"
          label={messages["admin.endsAt"]}
          defaultValue={toDateTimeLocal(item?.endsAt)}
        />
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <input type="checkbox" name="published" defaultChecked={item?.published ?? false} />
        {messages["admin.publish"]}
      </label>
    </AdminForm>
  );
}
