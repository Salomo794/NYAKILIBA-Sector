import type { Service } from "@prisma/client";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { AdminForm } from "@/components/admin/admin-form";
import { FormField, LocalizedInputs } from "@/components/admin/admin-fields";
import { saveServiceAction } from "@/actions/admin";

export function ServiceForm({
  locale,
  csrf,
  messages,
  item,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  item?: Service | null;
}) {
  return (
    <AdminForm action={saveServiceAction} submitLabel={messages["admin.saveChanges"]}>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      {item ? <input type="hidden" name="id" value={item.id} /> : null}

      <FormField
        id="service-slug"
        name="slug"
        label={messages["admin.slug"]}
        defaultValue={item?.slug}
        required
        placeholder="civil-registration"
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
        rows={4}
      />
      <LocalizedInputs
        nameBase="steps"
        labels={[messages["admin.stepsEn"], messages["admin.stepsRw"], messages["admin.stepsFr"]]}
        values={{ en: item?.stepsEn, rw: item?.stepsRw, fr: item?.stepsFr }}
        multiline
        rows={6}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="service-formUrl"
          name="formUrl"
          label={messages["admin.formUrl"]}
          defaultValue={item?.formUrl}
          placeholder="/uploads/forms/form.pdf"
        />
        <FormField
          id="service-sortOrder"
          name="sortOrder"
          type="number"
          label={messages["admin.sortOrder"]}
          defaultValue={item?.sortOrder ?? 0}
        />
      </div>

      <LocalizedInputs
        nameBase="formLabel"
        labels={[
          messages["admin.formLabelEn"],
          messages["admin.formLabelRw"],
          messages["admin.formLabelFr"],
        ]}
        values={{ en: item?.formLabelEn, rw: item?.formLabelRw, fr: item?.formLabelFr }}
        required={false}
      />

      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <input type="checkbox" name="published" defaultChecked={item?.published ?? true} />
        {messages["admin.publish"]}
      </label>
    </AdminForm>
  );
}
