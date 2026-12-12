import { z } from "zod";
import { locales } from "@/i18n/config";

export function formDataToObject(formData: FormData): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") result[key] = value;
  }
  return result;
}

export function isChecked(formData: FormData, name: string): boolean {
  const value = formData.get(name);
  return value === "on" || value === "true" || value === "1";
}

export function emptyToUndefined(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined));

const email = z
  .string()
  .trim()
  .min(3)
  .max(254)
  .email()
  .transform((value) => value.toLowerCase());

export const emailSchema = email;
// Minimum strength: at least 10 characters, containing both letters and numbers.
export const passwordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters.")
  .max(72, "Password must be at most 72 characters.")
  .refine((value) => /[A-Za-z]/.test(value) && /[0-9]/.test(value), {
    message: "Password must contain both letters and numbers.",
  });

export const localeSchema = z.enum(locales);

export const contactSchema = z.object({
  name: text(2, 100),
  email,
  phone: optionalText(30),
  subject: optionalText(150),
  body: text(10, 5000),
  locale: localeSchema,
  website: z.string().max(500).optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(72),
});

export const registerSchema = z
  .object({
    name: text(2, 100),
    email,
    password: passwordSchema,
    confirmPassword: z.string().min(1).max(72),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "auth.passwordMismatch",
  });

export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(32).max(200),
    password: passwordSchema,
    confirmPassword: z.string().min(1).max(72),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "auth.passwordMismatch",
  });

export const serviceRequestSchema = z.object({
  name: text(2, 100),
  email,
  phone: optionalText(30),
  serviceId: optionalText(40),
  details: text(10, 5000),
  locale: localeSchema,
});

export const trackRequestSchema = z.object({
  trackingCode: text(5, 40),
  email,
});

const safeImagePath = z
  .string()
  .trim()
  .max(1000)
  .refine((value) => value === "" || value.startsWith("/") || /^https:\/\//.test(value), {
    message: "Must be a local path or an HTTPS URL.",
  })
  .transform((value) => (value === "" ? undefined : value));

const safeFormPath = z
  .string()
  .trim()
  .max(1000)
  .refine((value) => value === "" || value.startsWith("/") || /^https:\/\//.test(value), {
    message: "Must be a local path or an HTTPS URL.",
  })
  .transform((value) => (value === "" ? undefined : value));

const optionalDate = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined))
  .refine((value) => !value || !Number.isNaN(new Date(value).getTime()), {
    message: "Invalid date.",
  });

const requiredDate = z
  .string()
  .trim()
  .min(1)
  .refine((value) => !Number.isNaN(new Date(value).getTime()), { message: "Invalid date." });

export const newsSchema = z.object({
  slug: text(1, 100),
  titleEn: text(1, 200),
  titleRw: text(1, 200),
  titleFr: text(1, 200),
  excerptEn: text(1, 500),
  excerptRw: text(1, 500),
  excerptFr: text(1, 500),
  bodyEn: text(1, 20000),
  bodyRw: text(1, 20000),
  bodyFr: text(1, 20000),
  categoryEn: optionalText(80),
  categoryRw: optionalText(80),
  categoryFr: optionalText(80),
  coverImage: safeImagePath.optional(),
  coverAlt: optionalText(300),
  published: z.boolean(),
  publishedAt: optionalDate,
});

export const eventSchema = z.object({
  slug: text(1, 100),
  titleEn: text(1, 200),
  titleRw: text(1, 200),
  titleFr: text(1, 200),
  descriptionEn: text(1, 5000),
  descriptionRw: text(1, 5000),
  descriptionFr: text(1, 5000),
  locationEn: text(1, 200),
  locationRw: text(1, 200),
  locationFr: text(1, 200),
  startsAt: requiredDate,
  endsAt: optionalDate,
  published: z.boolean(),
});

export const gallerySchema = z.object({
  url: z
    .string()
    .trim()
    .min(1)
    .max(1000)
    .refine((value) => value.startsWith("/") || /^https:\/\//.test(value), {
      message: "Must be a local path or an HTTPS URL.",
    }),
  altEn: text(1, 300),
  altRw: text(1, 300),
  altFr: text(1, 300),
  captionEn: optionalText(300),
  captionRw: optionalText(300),
  captionFr: optionalText(300),
  sortOrder: z.coerce.number().int().min(0).max(10000),
  published: z.boolean(),
});

export const leaderSchema = z.object({
  name: text(1, 150),
  roleEn: text(1, 150),
  roleRw: text(1, 150),
  roleFr: text(1, 150),
  bioEn: optionalText(3000),
  bioRw: optionalText(3000),
  bioFr: optionalText(3000),
  photoUrl: safeImagePath.optional(),
  sortOrder: z.coerce.number().int().min(0).max(10000),
  published: z.boolean(),
});

export const serviceSchema = z.object({
  slug: text(1, 100),
  titleEn: text(1, 200),
  titleRw: text(1, 200),
  titleFr: text(1, 200),
  descriptionEn: text(1, 5000),
  descriptionRw: text(1, 5000),
  descriptionFr: text(1, 5000),
  stepsEn: text(1, 5000),
  stepsRw: text(1, 5000),
  stepsFr: text(1, 5000),
  formUrl: safeFormPath.optional(),
  formLabelEn: optionalText(150),
  formLabelRw: optionalText(150),
  formLabelFr: optionalText(150),
  sortOrder: z.coerce.number().int().min(0).max(10000),
  published: z.boolean(),
});

export const contactNumberSchema = z.object({
  labelEn: text(1, 150),
  labelRw: text(1, 150),
  labelFr: text(1, 150),
  phone: text(3, 40),
  category: z.enum(["EMERGENCY", "OFFICE", "OTHER"]),
  sortOrder: z.coerce.number().int().min(0).max(10000),
  published: z.boolean(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    password: passwordSchema,
    confirmPassword: z
      .string()
      .optional()
      .transform((value) => value ?? ""),
  })
  .refine((data) => data.confirmPassword === "" || data.confirmPassword === data.password, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

// Self-service account settings: display name, login email and password.
export const accountNameSchema = z.object({ name: text(2, 60) });

export const accountEmailSchema = z.object({
  email,
  currentPassword: z.string().min(1).max(72),
});

export const accountPasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(72),
    password: passwordSchema,
    confirmPassword: z.string().min(1).max(72),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "auth.passwordMismatch",
    path: ["confirmPassword"],
  });

export const userCreateSchema = z
  .object({
    name: text(2, 100),
    email,
    password: passwordSchema,
    confirmPassword: z
      .string()
      .optional()
      .transform((value) => value ?? ""),
    role: z.enum(["ADMIN", "STAFF", "RESIDENT"]),
  })
  .refine((data) => data.confirmPassword === "" || data.confirmPassword === data.password, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const userUpdateSchema = z
  .object({
    name: text(2, 100),
    role: z.enum(["ADMIN", "STAFF", "RESIDENT"]),
    isActive: z.boolean(),
    password: z
      .string()
      .optional()
      .transform((value) => value ?? "")
      .refine((value) => value === "" || passwordSchema.safeParse(value).success, {
        message: "Password must be at least 10 characters and contain letters and numbers.",
      }),
    confirmPassword: z
      .string()
      .optional()
      .transform((value) => value ?? ""),
  })
  .refine((data) => data.confirmPassword === "" || data.confirmPassword === data.password, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

const optionalEmail = z
  .string()
  .trim()
  .max(254)
  .optional()
  .transform((value) => (value && value.length > 0 ? value : ""))
  .refine((value) => value === "" || z.string().email().safeParse(value).success, {
    message: "Invalid email.",
  });

const optionalHttpsUrl = z
  .string()
  .trim()
  .max(300)
  .optional()
  .transform((value) => value ?? "")
  .refine((value) => value === "" || /^https:\/\/\S+$/i.test(value), {
    message: "Must be an https:// link or empty.",
  });

export const settingsSchema = z.object({
  contactEmail: optionalEmail,
  contactPhone: optionalText(40).transform((value) => value ?? ""),
  addressEn: optionalText(300).transform((value) => value ?? ""),
  addressRw: optionalText(300).transform((value) => value ?? ""),
  addressFr: optionalText(300).transform((value) => value ?? ""),
  hoursEn: optionalText(300).transform((value) => value ?? ""),
  hoursRw: optionalText(300).transform((value) => value ?? ""),
  hoursFr: optionalText(300).transform((value) => value ?? ""),
  mapUrl: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .transform((value) => value ?? "")
    .refine((value) => value === "" || /^https:\/\//.test(value), {
      message: "Must be an HTTPS URL.",
    }),
  contactPhoneInternational: optionalText(40).transform((value) => value ?? ""),
  socialInstagram: optionalHttpsUrl,
  socialFacebook: optionalHttpsUrl,
  socialX: optionalHttpsUrl,
  // Statistics stay empty until the official figures are confirmed; empty means not published.
  statsPopulation: text(0, 40).transform((value) => value || ""),
  statsCells: text(0, 40).transform((value) => value || ""),
  statsVillages: text(0, 40).transform((value) => value || ""),
  lastUpdated: optionalText(40).transform((value) => value ?? ""),
});

export const searchSchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
});

export function fieldErrors(error: z.ZodError): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : "_form";
    const messages = result[key];
    if (messages) messages.push(issue.message);
    else result[key] = [issue.message];
  }
  return result;
}
