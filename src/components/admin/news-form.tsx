import Image from "next/image";
import type { News } from "@prisma/client";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { AdminForm, AdminFieldError } from "@/components/admin/admin-form";
import { saveNewsAction } from "@/actions/admin";
import { toDateTimeLocal } from "@/lib/utils";

function LocalizedFields({
  prefix,
  labels,
  value,
  multiline = false,
  rows = 4,
}: {
  prefix: "title" | "excerpt" | "body" | "category";
  labels: [string, string, string];
  value: { en?: string | null; rw?: string | null; fr?: string | null };
  multiline?: boolean;
  rows?: number;
}) {
  const keys = ["En", "Rw", "Fr"] as const;
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {keys.map((suffix, index) => {
        const name = `${prefix}${suffix}`;
        const id = `news-${name}`;
        return (
          <div key={name}>
            <label htmlFor={id} className="label">
              {labels[index]}
            </label>
            {multiline ? (
              <textarea
                id={id}
                name={name}
                rows={rows}
                required
                defaultValue={value[suffix.toLowerCase() as "en" | "rw" | "fr"] ?? ""}
                className="textarea"
              />
            ) : (
              <input
                id={id}
                name={name}
                required
                defaultValue={value[suffix.toLowerCase() as "en" | "rw" | "fr"] ?? ""}
                className="input"
              />
            )}
            <AdminFieldError name={name} />
          </div>
        );
      })}
    </div>
  );
}

export function NewsForm({
  locale,
  csrf,
  messages,
  item,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  item?: News | null;
}) {
  return (
    <AdminForm action={saveNewsAction} submitLabel={messages["admin.saveChanges"]}>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      {item ? <input type="hidden" name="id" value={item.id} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="news-slug" className="label">
            {messages["admin.slug"]}
          </label>
          <input
            id="news-slug"
            name="slug"
            required
            defaultValue={item?.slug ?? ""}
            className="input font-mono"
            placeholder="my-news-item"
          />
          <AdminFieldError name="slug" />
        </div>
        <div>
          <label htmlFor="news-publishedAt" className="label">
            {messages["admin.publishedAt"]}
          </label>
          <input
            id="news-publishedAt"
            name="publishedAt"
            type="datetime-local"
            defaultValue={toDateTimeLocal(item?.publishedAt)}
            className="input"
          />
          <AdminFieldError name="publishedAt" />
        </div>
      </div>

      <LocalizedFields
        prefix="title"
        labels={[messages["admin.titleEn"], messages["admin.titleRw"], messages["admin.titleFr"]]}
        value={{ en: item?.titleEn, rw: item?.titleRw, fr: item?.titleFr }}
      />
      <LocalizedFields
        prefix="excerpt"
        labels={[
          messages["admin.excerptEn"],
          messages["admin.excerptRw"],
          messages["admin.excerptFr"],
        ]}
        value={{ en: item?.excerptEn, rw: item?.excerptRw, fr: item?.excerptFr }}
        multiline
        rows={3}
      />
      <LocalizedFields
        prefix="body"
        labels={[messages["admin.bodyEn"], messages["admin.bodyRw"], messages["admin.bodyFr"]]}
        value={{ en: item?.bodyEn, rw: item?.bodyRw, fr: item?.bodyFr }}
        multiline
        rows={10}
      />
      <LocalizedFields
        prefix="category"
        labels={[
          messages["admin.categoryEn"],
          messages["admin.categoryRw"],
          messages["admin.categoryFr"],
        ]}
        value={{ en: item?.categoryEn, rw: item?.categoryRw, fr: item?.categoryFr }}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="news-coverAlt" className="label">
            {messages["admin.coverAlt"]}
          </label>
          <input
            id="news-coverAlt"
            name="coverAlt"
            defaultValue={item?.coverAlt ?? ""}
            className="input"
          />
          <AdminFieldError name="coverAlt" />
        </div>
        <div>
          <label htmlFor="news-coverFile" className="label">
            {messages["admin.coverImage"]}
          </label>
          <input
            id="news-coverFile"
            name="coverFile"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="input py-2"
          />
          <p className="field-help">{messages["admin.imageHelp"]}</p>
        </div>
      </div>

      {item?.coverImage ? (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 p-3">
          <Image
            src={item.coverImage}
            alt={item.coverAlt ?? ""}
            width={200}
            height={120}
            className="h-20 w-32 rounded-lg object-cover"
          />
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input type="checkbox" name="removeCover" />
            {messages["admin.removeImage"]}
          </label>
        </div>
      ) : null}

      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <input type="checkbox" name="published" defaultChecked={item?.published ?? false} />
        {messages["admin.publish"]}
      </label>
    </AdminForm>
  );
}
