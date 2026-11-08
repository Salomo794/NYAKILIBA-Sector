import { describe, expect, it } from "vitest";
import {
  contactSchema,
  loginSchema,
  newsSchema,
  registerSchema,
  serviceRequestSchema,
} from "@/lib/validation";

describe("public form validation", () => {
  it("accepts a valid contact message", () => {
    const result = contactSchema.safeParse({
      name: "Test Person",
      email: "TEST@example.org",
      phone: "",
      subject: "Hello",
      body: "This is a valid message body.",
      locale: "rw",
      website: "",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("test@example.org");
    }
  });

  it("rejects a contact message with a short body", () => {
    const result = contactSchema.safeParse({
      name: "Test Person",
      email: "test@example.org",
      body: "short",
      locale: "en",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.body).toBeTruthy();
    }
  });

  it("requires matching passwords on registration", () => {
    const result = registerSchema.safeParse({
      name: "Test Person",
      email: "test@example.org",
      password: "long-enough-password",
      confirmPassword: "different-password",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid login emails", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(false);
  });

  it("validates service requests", () => {
    const result = serviceRequestSchema.safeParse({
      name: "Test Person",
      email: "test@example.org",
      details: "Please help me with an official document.",
      locale: "fr",
    });
    expect(result.success).toBe(true);
  });
});

describe("admin content validation", () => {
  const validNews = {
    slug: "sample-news",
    titleEn: "Title",
    titleRw: "Umutwe",
    titleFr: "Titre",
    excerptEn: "Excerpt",
    excerptRw: "Incamake",
    excerptFr: "Résumé",
    bodyEn: "Body",
    bodyRw: "Umubiri",
    bodyFr: "Corps",
    published: true,
  };

  it("accepts valid news content", () => {
    expect(newsSchema.safeParse(validNews).success).toBe(true);
  });

  it("rejects missing translations", () => {
    const result = newsSchema.safeParse({ ...validNews, titleFr: "" });
    expect(result.success).toBe(false);
  });

  it("rejects unsafe image URLs", () => {
    const result = newsSchema.safeParse({ ...validNews, coverImage: "javascript:alert(1)" });
    expect(result.success).toBe(false);
  });
});
