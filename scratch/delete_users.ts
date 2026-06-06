import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const emails = ['akeelreshi7@gmail.com', 'reshiakeel5@gmail.com']

  console.log('Attempting to delete users and invitations for:', emails)

  // 1. Delete from TeamInvitation if they exist
  const deletedInvitations = await prisma.teamInvitation.deleteMany({
    where: {
      email: {
        in: emails
      }
    }
  })
  console.log(`Deleted ${deletedInvitations.count} pending team invitations.`)

  // 2. Delete from User table if they exist
  const deletedUsers = await prisma.user.deleteMany({
    where: {
      email: {
        in: emails
      }
    }
  })
  console.log(`Deleted ${deletedUsers.count} users from the database.`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
