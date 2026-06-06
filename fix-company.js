const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.company.updateMany({ data: { status: 'ACTIVE' } })
  .then(() => console.log('Company set to ACTIVE'))
  .catch(console.error)
  .finally(() => prisma.$disconnect());
