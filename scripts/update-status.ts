import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const status = process.argv[2];
  if (!status) {
    console.error("Please provide a status: PAST_DUE, SUSPENDED, ACTIVE");
    process.exit(1);
  }
  
  const company = await prisma.company.findFirst();
  if (company) {
    await prisma.company.update({
      where: { id: company.id },
      data: { status: status as any }
    });
    console.log(`Updated company status to ${status}`);
  } else {
    console.log("No company found");
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
