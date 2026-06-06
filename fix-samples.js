const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Get all samples
  const samples = await prisma.sample.findMany({
    include: { project: true }
  });

  let updated = 0;
  for (const sample of samples) {
    if (!sample.clientId && !sample.projectId) {
      // Find a client to assign to
      const client = await prisma.client.findFirst({ where: { companyId: sample.companyId } });
      if (client) {
        await prisma.sample.update({
          where: { id: sample.id },
          data: { clientId: client.id }
        });
        updated++;
      }
    }
  }
  console.log(`Updated ${updated} samples to have a clientId.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
