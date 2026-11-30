import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      count: vi.fn(),
      delete: vi.fn(),
    },
  },
  validateCsrf: vi.fn(),
  getCurrentUser: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/db", () => ({ prisma: h.prisma }));
vi.mock("@/lib/auth/csrf", () => ({ validateCsrf: h.validateCsrf }));
vi.mock("@/lib/auth/session", () => ({ getCurrentUser: h.getCurrentUser }));
vi.mock("next/cache", () => ({ revalidatePath: h.revalidatePath }));

import { deleteUserAction } from "@/actions/admin";

const admin = { id: "admin-1", email: "admin@example.org", name: "Admin", role: "ADMIN" };

function form(id: string): FormData {
  const fd = new FormData();
  fd.set("csrf", "token");
  fd.set("locale", "en");
  fd.set("id", id);
  return fd;
}

beforeEach(() => {
  vi.clearAllMocks();
  h.validateCsrf.mockResolvedValue(true);
  h.getCurrentUser.mockResolvedValue(admin);
});

describe("deleteUserAction", () => {
  it("rejects invalid CSRF", async () => {
    h.validateCsrf.mockResolvedValue(false);
    const result = await deleteUserAction({ status: "idle" }, form("user-1"));
    expect(result.status).toBe("error");
    expect(h.prisma.user.delete).not.toHaveBeenCalled();
  });

  it("rejects non-admin callers", async () => {
    h.getCurrentUser.mockResolvedValue({ ...admin, role: "STAFF" });
    const result = await deleteUserAction({ status: "idle" }, form("user-1"));
    expect(result.status).toBe("error");
    expect(h.prisma.user.findUnique).not.toHaveBeenCalled();
    expect(h.prisma.user.delete).not.toHaveBeenCalled();
  });

  it("rejects self-deletion", async () => {
    const result = await deleteUserAction({ status: "idle" }, form(admin.id));
    expect(result.status).toBe("error");
    expect(h.prisma.user.delete).not.toHaveBeenCalled();
  });

  it("rejects deleting the last active admin", async () => {
    h.prisma.user.findUnique.mockResolvedValue({ id: "admin-2", role: "ADMIN", isActive: true });
    h.prisma.user.count.mockResolvedValue(1);
    const result = await deleteUserAction({ status: "idle" }, form("admin-2"));
    expect(result.status).toBe("error");
    expect(h.prisma.user.delete).not.toHaveBeenCalled();
  });

  it("deletes a non-admin user", async () => {
    h.prisma.user.findUnique.mockResolvedValue({ id: "user-1", role: "RESIDENT", isActive: true });
    h.prisma.user.delete.mockResolvedValue({ id: "user-1" });
    const result = await deleteUserAction({ status: "idle" }, form("user-1"));
    expect(result.status).toBe("success");
    expect(h.prisma.user.delete).toHaveBeenCalledWith({ where: { id: "user-1" } });
    expect(h.revalidatePath).toHaveBeenCalledWith("/en/admin/users");
  });
});
