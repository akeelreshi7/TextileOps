const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const s = await prisma.sample.findFirst();
    if (!s) return;
    const cloneData = {
      name: s.name + ' COPY',
      type: 'FABRIC',
      composition: s.composition,
      color: s.color,
      gsm: s.gsm,
      status: 'draft',
      companyId: s.companyId
    };
    await prisma.sample.create({ data: cloneData });
    console.log('success');
  } catch(e) {
    console.error('ERROR:', e.message);
  }
}

main().finally(() => prisma.$disconnect());
