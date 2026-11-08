import type { Leader } from "@prisma/client";
import Image from "next/image";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { AdminForm } from "@/components/admin/admin-form";
import { FormField, LocalizedInputs } from "@/components/admin/admin-fields";
import { saveLeaderAction } from "@/actions/admin";

export function LeaderForm({
  locale,
  csrf,
  messages,
  item,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  item?: Leader | null;
}) {
  return (
    <AdminForm action={saveLeaderAction} submitLabel={messages["admin.saveChanges"]}>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      {item ? <input type="hidden" name="id" value={item.id} /> : null}

      <FormField
        id="leader-name"
        name="name"
        label={messages["admin.name"]}
        defaultValue={item?.name}
        required
      />

      <div>
        <label htmlFor="leader-photoFile" className="label">
          {messages["admin.photo"]}
        </label>
        <input
          id="leader-photoFile"
          name="photoFile"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="input py-2"
        />
        <p className="field-help">{messages["admin.imageHelp"]}</p>
      </div>

      {item?.photoUrl ? (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 p-3">
          <Image
            src={item.photoUrl}
            alt={item.name}
            width={80}
            height={80}
            className="h-16 w-16 rounded-full object-cover"
          />
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input type="checkbox" name="removePhoto" />
            {messages["admin.removeImage"]}
          </label>
        </div>
      ) : null}

      <LocalizedInputs
        nameBase="role"
        labels={[messages["admin.roleEn"], messages["admin.roleRw"], messages["admin.roleFr"]]}
        values={{ en: item?.roleEn, rw: item?.roleRw, fr: item?.roleFr }}
      />
      <LocalizedInputs
        nameBase="bio"
        labels={[messages["admin.bioEn"], messages["admin.bioRw"], messages["admin.bioFr"]]}
        values={{ en: item?.bioEn, rw: item?.bioRw, fr: item?.bioFr }}
        multiline
        rows={4}
        required={false}
      />

      <FormField
        id="leader-sortOrder"
        name="sortOrder"
        type="number"
        label={messages["admin.sortOrder"]}
        defaultValue={item?.sortOrder ?? 0}
      />

      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <input type="checkbox" name="published" defaultChecked={item?.published ?? true} />
        {messages["admin.publish"]}
      </label>
    </AdminForm>
  );
}
