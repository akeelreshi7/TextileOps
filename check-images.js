const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const samples = await prisma.sample.findMany({ select: { id: true, images: true } });
  for (const sample of samples) {
    if (sample.images && Array.isArray(sample.images)) {
      console.log(`Sample ${sample.id} images:`, sample.images);
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
