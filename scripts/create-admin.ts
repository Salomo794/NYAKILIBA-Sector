import "dotenv/config";
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const prisma = new PrismaClient();

async function main() {
  const rl = createInterface({ input, output });

  const email =
    process.env.ADMIN_EMAIL ?? (await rl.question("Admin email: ")).trim().toLowerCase();
  const name = process.env.ADMIN_NAME ?? (await rl.question("Admin full name: ")).trim();
  const password =
    process.env.ADMIN_PASSWORD ?? (await rl.question("Admin password (min 10 chars): "));

  rl.close();

  if (!email.includes("@") || password.length < 10) {
    throw new Error("Provide a valid email and a password of at least 10 characters.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, role: Role.ADMIN, isActive: true },
    create: { email, name, passwordHash, role: Role.ADMIN },
  });

  console.log(`Admin ready: ${user.email} (${user.id})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
