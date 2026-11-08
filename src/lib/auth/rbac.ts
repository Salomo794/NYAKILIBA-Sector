import type { Role } from "@prisma/client";

export const ADMIN_ROLES: Role[] = ["ADMIN"];
export const STAFF_ROLES: Role[] = ["ADMIN", "STAFF"];
export const AUTHENTICATED_ROLES: Role[] = ["ADMIN", "STAFF", "RESIDENT"];

export function isAdmin(role: Role | string | null | undefined): boolean {
  return role === "ADMIN";
}

export function isStaff(role: Role | string | null | undefined): boolean {
  return role === "ADMIN" || role === "STAFF";
}

export function canManageContent(role: Role | string | null | undefined): boolean {
  return isStaff(role);
}

export function canManageUsers(role: Role | string | null | undefined): boolean {
  return isAdmin(role);
}

export function canManageSettings(role: Role | string | null | undefined): boolean {
  return isAdmin(role);
}

export function canViewInbox(role: Role | string | null | undefined): boolean {
  return isAdmin(role);
}

export function canViewRequests(role: Role | string | null | undefined): boolean {
  return isAdmin(role);
}

export function hasRole(
  role: Role | string | null | undefined,
  allowed: readonly (Role | string)[],
): boolean {
  return !!role && allowed.includes(role);
}
