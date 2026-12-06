"use server";

import { revalidatePath } from "next/cache";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getMessages, type Messages } from "@/i18n/dictionaries";
import { isLocale, type Locale } from "@/i18n/config";
import { validateCsrf } from "@/lib/auth/csrf";
import { getCurrentUser, type CurrentUser } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import { isAdmin, isStaff } from "@/lib/auth/rbac";
import {
  contactNumberSchema,
  eventSchema,
  fieldErrors,
  formDataToObject,
  gallerySchema,
  isChecked,
  leaderSchema,
  newsSchema,
  serviceSchema,
  settingsSchema,
  userCreateSchema,
  userUpdateSchema,
} from "@/lib/validation";
import { getUploadFile, uploadImage } from "@/lib/storage";
import { sendRequestStatusEmail } from "@/lib/email";

import type { ActionState } from "@/lib/action-state";

type Guard =
  | { ok: true; locale: Locale; messages: Messages; user: CurrentUser }
  | { ok: false; state: ActionState };

function resolveLocale(raw: Record<string, string>): Locale {
  return isLocale(raw.locale) ? raw.locale : "rw";
}

async function begin(formData: FormData): Promise<Guard> {
  const raw = formDataToObject(formData);
  const locale = resolveLocale(raw);
  const messages = getMessages(locale);

  if (!(await validateCsrf(formData))) {
    return { ok: false, state: { status: "error", message: messages["admin.csrf"] } };
  }

  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, state: { status: "error", message: messages["auth.loginRequired"] } };
  }

  return { ok: true, locale, messages, user };
}

function permissionDenied(messages: Messages): ActionState {
  return { status: "error", message: messages["admin.noPermission"] };
}

function parseErrors(error: Parameters<typeof fieldErrors>[0], messages: Messages): ActionState {
  return {
    status: "error",
    message: messages["common.error"],
    errors: fieldErrors(error),
  };
}

function revalidateNews(locale: Locale, slug?: string) {
  revalidatePath(`/${locale}`);
  revalidatePath(`/${locale}/news`);
  if (slug) revalidatePath(`/${locale}/news/${slug}`);
  revalidatePath(`/${locale}/admin/news`);
}

function revalidateEvents(locale: Locale) {
  revalidatePath(`/${locale}`);
  revalidatePath(`/${locale}/events`);
  revalidatePath(`/${locale}/admin/events`);
}

function revalidateGallery(locale: Locale) {
  revalidatePath(`/${locale}/gallery`);
  revalidatePath(`/${locale}/admin/gallery`);
}

function revalidateLeaders(locale: Locale) {
  revalidatePath(`/${locale}/leadership`);
  revalidatePath(`/${locale}/admin/leaders`);
}

function revalidateServices(locale: Locale) {
  revalidatePath(`/${locale}`);
  revalidatePath(`/${locale}/services`);
  revalidatePath(`/${locale}/admin/services`);
}

function revalidateContacts(locale: Locale) {
  revalidatePath(`/${locale}/contacts`);
  revalidatePath(`/${locale}/contact`);
  revalidatePath(`/${locale}/admin/contacts`);
}

async function resolveImage(
  formData: FormData,
  fileField: string,
  folder: string,
  fallback: string | undefined,
  remove: boolean,
): Promise<{ ok: true; url: string | undefined } | { ok: false; error: string }> {
  const file = getUploadFile(formData, fileField);
  if (file) {
    const uploaded = await uploadImage(file, folder);
    if (!uploaded.ok) return uploaded;
    return { ok: true, url: uploaded.url };
  }
  return { ok: true, url: remove ? undefined : fallback };
}

export async function saveNewsAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isStaff(guard.user.role)) return permissionDenied(guard.messages);
  const { locale, messages } = guard;
  const raw = formDataToObject(formData);

  const parsed = newsSchema.safeParse({ ...raw, published: isChecked(formData, "published") });
  if (!parsed.success) return parseErrors(parsed.error, messages);

  const id = raw.id || undefined;
  const existing = id
    ? await prisma.news.findUnique({ where: { id }, select: { id: true, publishedAt: true } })
    : null;
  if (id && !existing) return { status: "error", message: messages["common.notFound"] };

  const image = await resolveImage(
    formData,
    "coverFile",
    "news",
    parsed.data.coverImage,
    raw.removeCover === "on",
  );
  if (!image.ok) return { status: "error", message: messages["admin.invalidImage"] };

  const data = {
    slug: parsed.data.slug,
    titleEn: parsed.data.titleEn,
    titleRw: parsed.data.titleRw,
    titleFr: parsed.data.titleFr,
    excerptEn: parsed.data.excerptEn,
    excerptRw: parsed.data.excerptRw,
    excerptFr: parsed.data.excerptFr,
    bodyEn: parsed.data.bodyEn,
    bodyRw: parsed.data.bodyRw,
    bodyFr: parsed.data.bodyFr,
    categoryEn: parsed.data.categoryEn,
    categoryRw: parsed.data.categoryRw,
    categoryFr: parsed.data.categoryFr,
    coverImage: image.url,
    coverAlt: parsed.data.coverAlt,
    published: parsed.data.published,
    authorId: guard.user.id,
    publishedAt: parsed.data.publishedAt
      ? new Date(parsed.data.publishedAt)
      : parsed.data.published
        ? (existing?.publishedAt ?? new Date())
        : null,
  };

  try {
    if (id) {
      await prisma.news.update({ where: { id }, data });
    } else {
      await prisma.news.create({ data });
    }
  } catch (error) {
    console.error("[admin] save news failed", error);
    return { status: "error", message: messages["common.error"] };
  }

  revalidateNews(locale, data.slug);
  return { status: "success", message: messages["admin.savedMessage"] };
}

export async function deleteNewsAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isStaff(guard.user.role)) return permissionDenied(guard.messages);
  const raw = formDataToObject(formData);
  if (!raw.id) return { status: "error", message: guard.messages["common.error"] };

  await prisma.news.delete({ where: { id: raw.id } }).catch(() => null);
  revalidateNews(guard.locale);
  return { status: "success", message: guard.messages["admin.deletedMessage"] };
}

export async function toggleNewsAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isStaff(guard.user.role)) return permissionDenied(guard.messages);
  const raw = formDataToObject(formData);
  if (!raw.id) return { status: "error", message: guard.messages["common.error"] };

  const item = await prisma.news.findUnique({ where: { id: raw.id } });
  if (!item) return { status: "error", message: guard.messages["common.notFound"] };

  await prisma.news.update({
    where: { id: item.id },
    data: {
      published: !item.published,
      publishedAt: !item.published ? (item.publishedAt ?? new Date()) : item.publishedAt,
    },
  });
  revalidateNews(guard.locale, item.slug);
  return { status: "success", message: guard.messages["admin.savedMessage"] };
}

export async function saveEventAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isStaff(guard.user.role)) return permissionDenied(guard.messages);
  const { locale, messages } = guard;
  const raw = formDataToObject(formData);

  const parsed = eventSchema.safeParse({ ...raw, published: isChecked(formData, "published") });
  if (!parsed.success) return parseErrors(parsed.error, messages);

  const id = raw.id || undefined;
  const data = {
    slug: parsed.data.slug,
    titleEn: parsed.data.titleEn,
    titleRw: parsed.data.titleRw,
    titleFr: parsed.data.titleFr,
    descriptionEn: parsed.data.descriptionEn,
    descriptionRw: parsed.data.descriptionRw,
    descriptionFr: parsed.data.descriptionFr,
    locationEn: parsed.data.locationEn,
    locationRw: parsed.data.locationRw,
    locationFr: parsed.data.locationFr,
    startsAt: new Date(parsed.data.startsAt),
    endsAt: parsed.data.endsAt ? new Date(parsed.data.endsAt) : null,
    published: parsed.data.published,
  };

  try {
    if (id) {
      await prisma.event.update({ where: { id }, data });
    } else {
      await prisma.event.create({ data });
    }
  } catch (error) {
    console.error("[admin] save event failed", error);
    return { status: "error", message: messages["common.error"] };
  }

  revalidateEvents(locale);
  return { status: "success", message: messages["admin.savedMessage"] };
}

export async function deleteEventAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isStaff(guard.user.role)) return permissionDenied(guard.messages);
  const raw = formDataToObject(formData);
  if (!raw.id) return { status: "error", message: guard.messages["common.error"] };

  await prisma.event.delete({ where: { id: raw.id } }).catch(() => null);
  revalidateEvents(guard.locale);
  return { status: "success", message: guard.messages["admin.deletedMessage"] };
}

export async function saveGalleryAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isStaff(guard.user.role)) return permissionDenied(guard.messages);
  const { locale, messages } = guard;
  const raw = formDataToObject(formData);

  const image = await resolveImage(formData, "photoFile", "gallery", raw.url, false);
  if (!image.ok) return { status: "error", message: messages["admin.invalidImage"] };
  if (!image.url) return { status: "error", message: messages["admin.imageRequired"] };

  const parsed = gallerySchema.safeParse({
    ...raw,
    url: image.url,
    published: isChecked(formData, "published"),
  });
  if (!parsed.success) return parseErrors(parsed.error, messages);

  const id = raw.id || undefined;
  const data = {
    url: parsed.data.url,
    altEn: parsed.data.altEn,
    altRw: parsed.data.altRw,
    altFr: parsed.data.altFr,
    captionEn: parsed.data.captionEn,
    captionRw: parsed.data.captionRw,
    captionFr: parsed.data.captionFr,
    sortOrder: parsed.data.sortOrder,
    published: parsed.data.published,
  };

  try {
    if (id) {
      await prisma.galleryImage.update({ where: { id }, data });
    } else {
      await prisma.galleryImage.create({ data });
    }
  } catch (error) {
    console.error("[admin] save gallery failed", error);
    return { status: "error", message: messages["common.error"] };
  }

  revalidateGallery(locale);
  return { status: "success", message: messages["admin.savedMessage"] };
}

export async function deleteGalleryAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isStaff(guard.user.role)) return permissionDenied(guard.messages);
  const raw = formDataToObject(formData);
  if (!raw.id) return { status: "error", message: guard.messages["common.error"] };

  await prisma.galleryImage.delete({ where: { id: raw.id } }).catch(() => null);
  revalidateGallery(guard.locale);
  return { status: "success", message: guard.messages["admin.deletedMessage"] };
}

export async function saveLeaderAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const { locale, messages } = guard;
  const raw = formDataToObject(formData);

  const parsed = leaderSchema.safeParse({ ...raw, published: isChecked(formData, "published") });
  if (!parsed.success) return parseErrors(parsed.error, messages);

  const image = await resolveImage(
    formData,
    "photoFile",
    "leaders",
    parsed.data.photoUrl,
    raw.removePhoto === "on",
  );
  if (!image.ok) return { status: "error", message: messages["admin.invalidImage"] };

  const id = raw.id || undefined;
  const data = {
    name: parsed.data.name,
    roleEn: parsed.data.roleEn,
    roleRw: parsed.data.roleRw,
    roleFr: parsed.data.roleFr,
    bioEn: parsed.data.bioEn,
    bioRw: parsed.data.bioRw,
    bioFr: parsed.data.bioFr,
    photoUrl: image.url,
    sortOrder: parsed.data.sortOrder,
    published: parsed.data.published,
  };

  try {
    if (id) {
      await prisma.leader.update({ where: { id }, data });
    } else {
      await prisma.leader.create({ data });
    }
  } catch (error) {
    console.error("[admin] save leader failed", error);
    return { status: "error", message: messages["common.error"] };
  }

  revalidateLeaders(locale);
  return { status: "success", message: messages["admin.savedMessage"] };
}

export async function deleteLeaderAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const raw = formDataToObject(formData);
  if (!raw.id) return { status: "error", message: guard.messages["common.error"] };

  await prisma.leader.delete({ where: { id: raw.id } }).catch(() => null);
  revalidateLeaders(guard.locale);
  return { status: "success", message: guard.messages["admin.deletedMessage"] };
}

export async function saveServiceAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const { locale, messages } = guard;
  const raw = formDataToObject(formData);

  const parsed = serviceSchema.safeParse({ ...raw, published: isChecked(formData, "published") });
  if (!parsed.success) return parseErrors(parsed.error, messages);

  const id = raw.id || undefined;
  const data = {
    slug: parsed.data.slug,
    titleEn: parsed.data.titleEn,
    titleRw: parsed.data.titleRw,
    titleFr: parsed.data.titleFr,
    descriptionEn: parsed.data.descriptionEn,
    descriptionRw: parsed.data.descriptionRw,
    descriptionFr: parsed.data.descriptionFr,
    stepsEn: parsed.data.stepsEn,
    stepsRw: parsed.data.stepsRw,
    stepsFr: parsed.data.stepsFr,
    formUrl: parsed.data.formUrl,
    formLabelEn: parsed.data.formLabelEn,
    formLabelRw: parsed.data.formLabelRw,
    formLabelFr: parsed.data.formLabelFr,
    sortOrder: parsed.data.sortOrder,
    published: parsed.data.published,
  };

  try {
    if (id) {
      await prisma.service.update({ where: { id }, data });
    } else {
      await prisma.service.create({ data });
    }
  } catch (error) {
    console.error("[admin] save service failed", error);
    return { status: "error", message: messages["common.error"] };
  }

  revalidateServices(locale);
  return { status: "success", message: messages["admin.savedMessage"] };
}

export async function deleteServiceAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const raw = formDataToObject(formData);
  if (!raw.id) return { status: "error", message: guard.messages["common.error"] };

  await prisma.service.delete({ where: { id: raw.id } }).catch(() => null);
  revalidateServices(guard.locale);
  return { status: "success", message: guard.messages["admin.deletedMessage"] };
}

export async function saveContactAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const { locale, messages } = guard;
  const raw = formDataToObject(formData);

  const parsed = contactNumberSchema.safeParse({
    ...raw,
    published: isChecked(formData, "published"),
  });
  if (!parsed.success) return parseErrors(parsed.error, messages);

  const id = raw.id || undefined;
  const data = {
    labelEn: parsed.data.labelEn,
    labelRw: parsed.data.labelRw,
    labelFr: parsed.data.labelFr,
    phone: parsed.data.phone,
    category: parsed.data.category,
    sortOrder: parsed.data.sortOrder,
    published: parsed.data.published,
  };

  try {
    if (id) {
      await prisma.contactNumber.update({ where: { id }, data });
    } else {
      await prisma.contactNumber.create({ data });
    }
  } catch (error) {
    console.error("[admin] save contact failed", error);
    return { status: "error", message: messages["common.error"] };
  }

  revalidateContacts(locale);
  return { status: "success", message: messages["admin.savedMessage"] };
}

export async function deleteContactAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const raw = formDataToObject(formData);
  if (!raw.id) return { status: "error", message: guard.messages["common.error"] };

  await prisma.contactNumber.delete({ where: { id: raw.id } }).catch(() => null);
  revalidateContacts(guard.locale);
  return { status: "success", message: guard.messages["admin.deletedMessage"] };
}

export async function updateMessageStatusAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const raw = formDataToObject(formData);
  const status = raw.status;
  if (!raw.id || !status || !["NEW", "READ", "ARCHIVED"].includes(status)) {
    return { status: "error", message: guard.messages["common.error"] };
  }

  await prisma.message
    .update({ where: { id: raw.id }, data: { status: status as "NEW" | "READ" | "ARCHIVED" } })
    .catch(() => null);
  revalidatePath(`/${guard.locale}/admin/messages`);
  return { status: "success", message: guard.messages["admin.savedMessage"] };
}

export async function deleteMessageAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const raw = formDataToObject(formData);
  if (!raw.id) return { status: "error", message: guard.messages["common.error"] };

  await prisma.message.delete({ where: { id: raw.id } }).catch(() => null);
  revalidatePath(`/${guard.locale}/admin/messages`);
  return { status: "success", message: guard.messages["admin.deletedMessage"] };
}

export async function updateRequestAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const raw = formDataToObject(formData);
  const status = raw.status;
  if (!raw.id || !status || !["RECEIVED", "IN_PROGRESS", "DONE"].includes(status)) {
    return { status: "error", message: guard.messages["common.error"] };
  }

  const request = await prisma.serviceRequest
    .update({
      where: { id: raw.id },
      data: {
        status: status as "RECEIVED" | "IN_PROGRESS" | "DONE",
        adminNote: raw.adminNote?.trim() || null,
      },
    })
    .catch(() => null);

  if (!request) return { status: "error", message: guard.messages["common.notFound"] };

  await sendRequestStatusEmail(request.email, request.trackingCode, status);
  revalidatePath(`/${guard.locale}/admin/requests`);
  revalidatePath(`/${guard.locale}/account`);
  return { status: "success", message: guard.messages["admin.requestUpdated"] };
}

export async function createUserAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const { locale, messages } = guard;
  const raw = formDataToObject(formData);

  const parsed = userCreateSchema.safeParse(raw);
  if (!parsed.success) return parseErrors(parsed.error, messages);

  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) return { status: "error", message: messages["auth.emailTaken"] };

  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: await hashPassword(parsed.data.password),
      role: parsed.data.role,
    },
  });

  revalidatePath(`/${locale}/admin/users`);
  return { status: "success", message: messages["admin.savedMessage"] };
}

export async function updateUserAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const { locale, messages } = guard;
  const raw = formDataToObject(formData);
  if (!raw.id) return { status: "error", message: messages["common.error"] };

  const parsed = userUpdateSchema.safeParse({
    ...raw,
    isActive: isChecked(formData, "isActive"),
  });
  if (!parsed.success) return parseErrors(parsed.error, messages);

  if (raw.id === guard.user.id && parsed.data.role !== "ADMIN") {
    return { status: "error", message: messages["admin.unauthorized"] };
  }
  if (raw.id === guard.user.id && !parsed.data.isActive) {
    return { status: "error", message: messages["admin.unauthorized"] };
  }

  const target = await prisma.user.findUnique({ where: { id: raw.id } });
  if (!target) return { status: "error", message: messages["common.notFound"] };

  if (target.role === "ADMIN" && parsed.data.role !== "ADMIN") {
    const adminCount = await prisma.user.count({ where: { role: "ADMIN", isActive: true } });
    if (adminCount <= 1) return { status: "error", message: messages["admin.unauthorized"] };
  }

  await prisma.user.update({
    where: { id: target.id },
    data: {
      name: parsed.data.name,
      role: parsed.data.role as Role,
      isActive: parsed.data.isActive,
      ...(parsed.data.password
        ? {
            passwordHash: await hashPassword(parsed.data.password),
            // A password set by an administrator must be replaced by the account owner.
            mustChangePassword: true,
          }
        : {}),
    },
  });

  revalidatePath(`/${locale}/admin/users`);
  return { status: "success", message: messages["admin.savedMessage"] };
}

export async function updateSettingsAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const { locale, messages } = guard;
  const raw = formDataToObject(formData);

  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) return parseErrors(parsed.error, messages);

  const entries: Array<[string, string]> = [
    ["contact.email", parsed.data.contactEmail],
    ["contact.phone", parsed.data.contactPhone],
    ["contact.phoneInternational", parsed.data.contactPhoneInternational],
    ["contact.address.rw", parsed.data.addressRw],
    ["contact.address.en", parsed.data.addressEn],
    ["contact.address.fr", parsed.data.addressFr],
    ["contact.hours.rw", parsed.data.hoursRw],
    ["contact.hours.en", parsed.data.hoursEn],
    ["contact.hours.fr", parsed.data.hoursFr],
    ["contact.mapUrl", parsed.data.mapUrl],
    ["social.instagram", parsed.data.socialInstagram],
    ["social.facebook", parsed.data.socialFacebook],
    ["social.x", parsed.data.socialX],
    ["stats.population", parsed.data.statsPopulation],
    ["stats.cells", parsed.data.statsCells],
    ["stats.villages", parsed.data.statsVillages],
    ["site.lastUpdated", parsed.data.lastUpdated],
  ];

  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        create: { key, value },
        update: { value },
      }),
    ),
  );

  revalidatePath(`/${locale}`, "layout");
  revalidatePath(`/${locale}/admin/settings`);
  return { status: "success", message: messages["admin.savedMessage"] };
}

export async function deleteUserAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const guard = await begin(formData);
  if (!guard.ok) return guard.state;
  if (!isAdmin(guard.user.role)) return permissionDenied(guard.messages);
  const raw = formDataToObject(formData);
  if (!raw.id) return { status: "error", message: guard.messages["common.error"] };

  // An admin cannot delete their own account; always keep at least one active admin.
  if (raw.id === guard.user.id) {
    return { status: "error", message: guard.messages["admin.unauthorized"] };
  }

  const target = await prisma.user.findUnique({ where: { id: raw.id } });
  if (!target) return { status: "error", message: guard.messages["common.notFound"] };

  if (target.role === "ADMIN" && target.isActive) {
    const adminCount = await prisma.user.count({ where: { role: "ADMIN", isActive: true } });
    if (adminCount <= 1) return { status: "error", message: guard.messages["admin.unauthorized"] };
  }

  await prisma.user.delete({ where: { id: target.id } });

  revalidatePath(`/${guard.locale}/admin/users`);
  return { status: "success", message: guard.messages["admin.deletedMessage"] };
}
