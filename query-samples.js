const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.sample.findMany({ select: { id: true, name: true, clientId: true, projectId: true, clientVisible: true } })
  .then(console.log)
  .catch(console.error)
  .finally(() => prisma.$disconnect());
