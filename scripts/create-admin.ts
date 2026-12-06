import "dotenv/config";
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

// Non-interactive admin creation.
// The password is read from the environment only and is never printed or written to disk.
//
//   ADMIN_EMAIL=sanidavid914@gmail.com ADMIN_NAME="Full Name" ADMIN_PASSWORD=... npm run create-admin

const prisma = new PrismaClient();

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const name = (process.env.ADMIN_NAME ?? "").trim();
  const password = process.env.ADMIN_PASSWORD ?? "";

  if (!email || !name || !password) {
    fail(
      'Missing input. Usage: ADMIN_EMAIL=you@example.com ADMIN_NAME="Full Name" ADMIN_PASSWORD=... npm run create-admin',
    );
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    fail("ADMIN_EMAIL is not a valid email address.");
  }
  if (password.length < 10) {
    fail("ADMIN_PASSWORD must be at least 10 characters.");
  }
  if (password.length > 72) {
    fail("ADMIN_PASSWORD must be at most 72 characters.");
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    fail("ADMIN_PASSWORD must contain both letters and numbers.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      role: Role.ADMIN,
      isActive: true,
      mustChangePassword: true,
    },
    create: {
      email,
      name,
      passwordHash,
      role: Role.ADMIN,
      mustChangePassword: true,
    },
  });

  console.log(`Admin ready: ${user.email} (${user.id}). A password change is required at first login.`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Admin creation failed.");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
