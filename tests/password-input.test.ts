import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PasswordInput } from "@/components/forms/password-input";
import { changePasswordSchema, userCreateSchema, userUpdateSchema } from "@/lib/validation";

describe("PasswordInput", () => {
  const markup = renderToStaticMarkup(
    createElement(PasswordInput, {
      id: "new-password",
      name: "password",
      label: "New password",
      showLabel: "Show password",
      hideLabel: "Hide password",
      autoComplete: "new-password",
      help: "Use at least 10 characters.",
    }),
  );

  it("renders a masked input by default", () => {
    expect(markup).toContain('type="password"');
    expect(markup).toContain('name="password"');
    // React 19 serialises the attribute as autoComplete; HTML attribute names are case-insensitive.
    expect(markup.toLowerCase()).toContain('autocomplete="new-password"');
  });

  it("renders a real button that never submits the form", () => {
    expect(markup).toContain('type="button"');
    expect(markup).not.toContain('type="submit"');
  });

  it("exposes the toggle state and a translated label for screen readers", () => {
    expect(markup).toContain('aria-pressed="false"');
    expect(markup).toContain('aria-label="Show password"');
    expect(markup).toContain('title="Show password"');
    expect(markup).toContain('aria-controls="new-password"');
  });

  it("keeps the help text associated with the field", () => {
    expect(markup).toContain('aria-describedby="new-password-help"');
    expect(markup).toContain("Use at least 10 characters.");
  });

  it("swaps the label and marks the field invalid when an error is shown", () => {
    const withError = renderToStaticMarkup(
      createElement(PasswordInput, {
        id: "confirm-password",
        name: "confirmPassword",
        label: "Confirm password",
        showLabel: "Show password",
        hideLabel: "Hide password",
        error: "The passwords do not match.",
      }),
    );
    expect(withError).toContain('aria-invalid="true"');
    expect(withError).toContain("The passwords do not match.");
  });
});

describe("password strength and confirmation", () => {
  it("rejects a weak password on account creation", () => {
    const result = userCreateSchema.safeParse({
      name: "Test Person",
      email: "person@example.org",
      password: "short1",
      confirmPassword: "short1",
      role: "STAFF",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password without numbers", () => {
    const result = userCreateSchema.safeParse({
      name: "Test Person",
      email: "person@example.org",
      password: "onlylettershere",
      confirmPassword: "onlylettershere",
      role: "STAFF",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a mismatched confirmation", () => {
    const result = userCreateSchema.safeParse({
      name: "Test Person",
      email: "person@example.org",
      password: "StrongPass123",
      confirmPassword: "StrongPass124",
      role: "STAFF",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes("confirmPassword"))).toBe(true);
    }
  });

  it("accepts a strong password with a matching confirmation", () => {
    const result = userCreateSchema.safeParse({
      name: "Test Person",
      email: "person@example.org",
      password: "StrongPass123",
      confirmPassword: "StrongPass123",
      role: "STAFF",
    });
    expect(result.success).toBe(true);
  });

  it("allows an admin to edit a user without changing the password", () => {
    const result = userUpdateSchema.safeParse({
      name: "Test Person",
      role: "RESIDENT",
      isActive: true,
      password: "",
      confirmPassword: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a weak replacement password when editing a user", () => {
    const result = userUpdateSchema.safeParse({
      name: "Test Person",
      role: "RESIDENT",
      isActive: true,
      password: "weak",
      confirmPassword: "weak",
    });
    expect(result.success).toBe(false);
  });
});

describe("change password validation", () => {
  it("requires the current password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "",
      password: "StrongPass123",
      confirmPassword: "StrongPass123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a weak new password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "OldPass123",
      password: "abc",
      confirmPassword: "abc",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a mismatched confirmation", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "OldPass123",
      password: "StrongPass123",
      confirmPassword: "StrongPass124",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a strong matching new password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "OldPass123",
      password: "StrongPass123",
      confirmPassword: "StrongPass123",
    });
    expect(result.success).toBe(true);
  });
});
