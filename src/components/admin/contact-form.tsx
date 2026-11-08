import type { ContactNumber } from "@prisma/client";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { AdminForm } from "@/components/admin/admin-form";
import { FormField, LocalizedInputs } from "@/components/admin/admin-fields";
import { saveContactAction } from "@/actions/admin";

export function ContactNumberForm({
  locale,
  csrf,
  messages,
  item,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  item?: ContactNumber | null;
}) {
  return (
    <AdminForm action={saveContactAction} submitLabel={messages["admin.saveChanges"]}>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      {item ? <input type="hidden" name="id" value={item.id} /> : null}

      <LocalizedInputs
        nameBase="label"
        labels={[messages["admin.labelEn"], messages["admin.labelRw"], messages["admin.labelFr"]]}
        values={{ en: item?.labelEn, rw: item?.labelRw, fr: item?.labelFr }}
      />
      <FormField
        id="contact-phone"
        name="phone"
        type="tel"
        label={messages["admin.phone"]}
        defaultValue={item?.phone}
        required
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-category" className="label">
            {messages["admin.contactCategory"]}
          </label>
          <select
            id="contact-category"
            name="category"
            defaultValue={item?.category ?? "OFFICE"}
            className="select"
          >
            <option value="EMERGENCY">{messages["contacts.emergency"]}</option>
            <option value="OFFICE">{messages["contacts.office"]}</option>
            <option value="OTHER">{messages["contacts.other"]}</option>
          </select>
        </div>
        <FormField
          id="contact-sortOrder"
          name="sortOrder"
          type="number"
          label={messages["admin.sortOrder"]}
          defaultValue={item?.sortOrder ?? 0}
        />
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <input type="checkbox" name="published" defaultChecked={item?.published ?? true} />
        {messages["admin.publish"]}
      </label>
    </AdminForm>
  );
}
