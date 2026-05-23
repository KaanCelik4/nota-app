import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("demo1234", 12);
  await prisma.user.upsert({
    where: { email: "demo@nota.app" },
    update: {},
    create: { name: "Demo Kullanıcı", email: "demo@nota.app", password },
  });
  console.log("Seed tamamlandı. demo@nota.app / demo1234");
}

main().catch(console.error).finally(() => prisma.$disconnect());
