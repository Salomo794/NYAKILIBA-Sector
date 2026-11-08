import { describe, expect, it } from "vitest";
import {
  canManageContent,
  canManageSettings,
  canManageUsers,
  canViewInbox,
  hasRole,
  isAdmin,
  isStaff,
} from "@/lib/auth/rbac";

describe("role based access control", () => {
  it("identifies admins and staff", () => {
    expect(isAdmin("ADMIN")).toBe(true);
    expect(isAdmin("STAFF")).toBe(false);
    expect(isStaff("STAFF")).toBe(true);
    expect(isStaff("RESIDENT")).toBe(false);
  });

  it("allows only staff and admins to manage content", () => {
    expect(canManageContent("ADMIN")).toBe(true);
    expect(canManageContent("STAFF")).toBe(true);
    expect(canManageContent("RESIDENT")).toBe(false);
  });

  it("restricts user, settings and inbox access to admins", () => {
    expect(canManageUsers("ADMIN")).toBe(true);
    expect(canManageUsers("STAFF")).toBe(false);
    expect(canManageSettings("ADMIN")).toBe(true);
    expect(canViewInbox("STAFF")).toBe(false);
  });

  it("checks role membership safely", () => {
    expect(hasRole("ADMIN", ["ADMIN"])).toBe(true);
    expect(hasRole(undefined, ["ADMIN"])).toBe(false);
  });
});
