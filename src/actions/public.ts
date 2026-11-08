"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getMessages } from "@/i18n/dictionaries";
import { isLocale, type Locale } from "@/i18n/config";
import { validateCsrf } from "@/lib/auth/csrf";
import { getCurrentUser } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp, normalizeIp } from "@/lib/request";
import {
  contactSchema,
  fieldErrors,
  formDataToObject,
  serviceRequestSchema,
  trackRequestSchema,
} from "@/lib/validation";
import { localized, uniqueTrackingCode } from "@/lib/utils";
import { sendMail } from "@/lib/email";
import type { ActionState } from "@/lib/action-state";

function resolveLocale(raw: Record<string, string>): Locale {
  return isLocale(raw.locale) ? raw.locale : "rw";
}

export async function submitContactAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = formDataToObject(formData);
  const locale = resolveLocale(raw);
  const messages = getMessages(locale);

  if (!(await validateCsrf(formData))) {
    return { status: "error", message: messages["admin.csrf"] };
  }

  if (raw.website && raw.website.trim().length > 0) {
    return { status: "success", message: messages["contact.success"] };
  }

  const ip = normalizeIp(await getClientIp());
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000).success) {
    return { status: "error", message: messages["contact.tooMany"] };
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: messages["common.error"],
      errors: fieldErrors(parsed.error),
    };
  }

  await prisma.message.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      subject: parsed.data.subject,
      body: parsed.data.body,
      locale,
    },
  });

  revalidatePath(`/${locale}/admin/messages`);

  return { status: "success", message: messages["contact.success"] };
}

export async function submitServiceRequestAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = formDataToObject(formData);
  const locale = resolveLocale(raw);
  const messages = getMessages(locale);

  if (!(await validateCsrf(formData))) {
    return { status: "error", message: messages["admin.csrf"] };
  }

  if (raw.website && raw.website.trim().length > 0) {
    return {
      status: "success",
      message: messages["account.requestSuccess"],
      trackingCode: "NYK-PENDING",
    };
  }

  const ip = normalizeIp(await getClientIp());
  if (!rateLimit(`request:${ip}`, 5, 10 * 60 * 1000).success) {
    return { status: "error", message: messages["contact.tooMany"] };
  }

  const parsed = serviceRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: messages["common.error"],
      errors: fieldErrors(parsed.error),
    };
  }

  const service = parsed.data.serviceId
    ? await prisma.service.findFirst({
        where: { id: parsed.data.serviceId, published: true },
        select: { id: true, titleEn: true, titleRw: true, titleFr: true },
      })
    : null;

  const user = await getCurrentUser();

  let created = null;
  for (let attempt = 0; attempt < 4 && !created; attempt += 1) {
    try {
      created = await prisma.serviceRequest.create({
        data: {
          trackingCode: uniqueTrackingCode(),
          userId: user?.id,
          serviceId: service?.id,
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone,
          details: parsed.data.details,
          locale,
        },
      });
    } catch (error) {
      if (attempt === 3) throw error;
    }
  }

  if (!created) {
    return { status: "error", message: messages["common.error"] };
  }

  await sendMail({
    to: parsed.data.email,
    subject: `Nyakiliba Sector - Request ${created.trackingCode} received`,
    text: `Your service request has been received.\n\nTracking code: ${created.trackingCode}\n\nKeep this code to follow the progress of your request.`,
  });

  revalidatePath(`/${locale}/account`);
  revalidatePath(`/${locale}/admin/requests`);

  return {
    status: "success",
    message: messages["account.requestSuccess"],
    trackingCode: created.trackingCode,
  };
}

export async function trackRequestAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = formDataToObject(formData);
  const locale = resolveLocale(raw);
  const messages = getMessages(locale);

  if (!(await validateCsrf(formData))) {
    return { status: "error", message: messages["admin.csrf"] };
  }

  const ip = normalizeIp(await getClientIp());
  if (!rateLimit(`track:${ip}`, 20, 10 * 60 * 1000).success) {
    return { status: "error", message: messages["contact.tooMany"] };
  }

  const parsed = trackRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: messages["common.error"],
      errors: fieldErrors(parsed.error),
    };
  }

  const request = await prisma.serviceRequest.findFirst({
    where: {
      trackingCode: parsed.data.trackingCode.trim().toUpperCase(),
      email: parsed.data.email,
    },
    include: { service: true },
  });

  if (!request) {
    return { status: "error", message: messages["account.notFound"] };
  }

  return {
    status: "success",
    trackingResult: {
      trackingCode: request.trackingCode,
      status: request.status,
      updatedAt: request.updatedAt.toISOString(),
      service: request.service ? localized(request.service, "title", locale) : undefined,
      details: request.details,
    },
  };
}
