import type { User } from "@prisma/client";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { AdminForm } from "@/components/admin/admin-form";
import { FormField } from "@/components/admin/admin-fields";
import { createUserAction, updateUserAction } from "@/actions/admin";

export function UserCreateForm({
  locale,
  csrf,
  messages,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
}) {
  return (
    <AdminForm action={createUserAction} submitLabel={messages["admin.createUser"]}>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />

      <FormField id="user-name" name="name" label={messages["admin.name"]} required />
      <FormField
        id="user-email"
        name="email"
        type="email"
        label={messages["auth.email"]}
        required
      />
      <FormField
        id="user-password"
        name="password"
        type="password"
        label={messages["admin.userPassword"]}
        required
        help={messages["auth.passwordHint"]}
      />
      <div>
        <label htmlFor="user-role" className="label">
          {messages["admin.userRole"]}
        </label>
        <select id="user-role" name="role" defaultValue="RESIDENT" className="select">
          <option value="RESIDENT">{messages["admin.roleResident"]}</option>
          <option value="STAFF">{messages["admin.roleStaff"]}</option>
          <option value="ADMIN">{messages["admin.roleAdmin"]}</option>
        </select>
      </div>
    </AdminForm>
  );
}

export function UserEditForm({
  locale,
  csrf,
  messages,
  item,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  item: User;
}) {
  return (
    <AdminForm action={updateUserAction} submitLabel={messages["admin.saveChanges"]}>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={item.id} />

      <div className="rounded-xl bg-slate-50 p-3 text-sm">
        <p className="font-bold text-ink">{item.email}</p>
        <p className="text-xs text-slate-500">
          {messages["admin.lastUpdated"]}: {item.updatedAt.toLocaleDateString()}
        </p>
      </div>

      <FormField
        id="user-name"
        name="name"
        label={messages["admin.name"]}
        defaultValue={item.name}
        required
      />
      <div>
        <label htmlFor="user-role" className="label">
          {messages["admin.userRole"]}
        </label>
        <select id="user-role" name="role" defaultValue={item.role} className="select">
          <option value="RESIDENT">{messages["admin.roleResident"]}</option>
          <option value="STAFF">{messages["admin.roleStaff"]}</option>
          <option value="ADMIN">{messages["admin.roleAdmin"]}</option>
        </select>
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <input type="checkbox" name="isActive" defaultChecked={item.isActive} />
        {messages["admin.userActive"]}
      </label>

      <p className="text-xs text-slate-500">{messages["admin.onlyAdminsManageUsers"]}</p>
    </AdminForm>
  );
}
