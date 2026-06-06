const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const samples = await prisma.sample.findMany({
    select: {
      id: true,
      name: true,
      clientId: true,
      projectId: true,
      clientVisible: true
    }
  });
  console.log(JSON.stringify(samples, null, 2));
}

main().finally(() => prisma.$disconnect());
