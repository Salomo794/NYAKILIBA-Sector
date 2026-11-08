import type { GalleryImage } from "@prisma/client";
import Image from "next/image";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { AdminForm } from "@/components/admin/admin-form";
import { FormField, LocalizedInputs } from "@/components/admin/admin-fields";
import { saveGalleryAction } from "@/actions/admin";

export function GalleryForm({
  locale,
  csrf,
  messages,
  item,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  item?: GalleryImage | null;
}) {
  return (
    <AdminForm action={saveGalleryAction} submitLabel={messages["admin.saveChanges"]}>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      {item ? <input type="hidden" name="id" value={item.id} /> : null}

      <div>
        <label htmlFor="gallery-photoFile" className="label">
          {messages["admin.photo"]}
        </label>
        <input
          id="gallery-photoFile"
          name="photoFile"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="input py-2"
        />
        <p className="field-help">{messages["admin.imageHelp"]}</p>
        {item ? (
          <div className="mt-3 flex items-center gap-3">
            <Image
              src={item.url}
              alt={item.altEn}
              width={160}
              height={100}
              className="h-16 w-24 rounded-lg object-cover"
            />
            <span className="text-xs text-slate-500">{messages["admin.currentImage"]}</span>
          </div>
        ) : null}
      </div>

      <FormField
        id="gallery-url"
        name="url"
        label={messages["admin.imageUrl"]}
        defaultValue={item?.url ?? ""}
        placeholder="/images/photo.webp or https://..."
        help={messages["admin.urlHelp"]}
      />

      <LocalizedInputs
        nameBase="alt"
        labels={[messages["admin.altEn"], messages["admin.altRw"], messages["admin.altFr"]]}
        values={{ en: item?.altEn, rw: item?.altRw, fr: item?.altFr }}
        maxLength={300}
      />
      <LocalizedInputs
        nameBase="caption"
        labels={[
          messages["admin.captionEn"],
          messages["admin.captionRw"],
          messages["admin.captionFr"],
        ]}
        values={{ en: item?.captionEn, rw: item?.captionRw, fr: item?.captionFr }}
        required={false}
        maxLength={300}
      />

      <FormField
        id="gallery-sortOrder"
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
