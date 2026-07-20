import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma";

const prisma = new PrismaClient();

const STORE_NAMES = ["강남점", "홍대점", "성수점", "판교점", "부산서면점"];

async function main() {
  const existing = await prisma.store.count();
  if (existing > 0) {
    console.log(`Stores already exist (${existing}), skipping seed.`);
    return;
  }

  await prisma.store.createMany({
    data: STORE_NAMES.map((name) => ({ name })),
  });

  console.log(`Seeded ${STORE_NAMES.length} stores.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
