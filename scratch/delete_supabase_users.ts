import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

async function main() {
  const emails = ['akeelreshi7@gmail.com', 'reshiakeel5@gmail.com']

  console.log('Fetching users from Supabase Auth...')
  const { data: users, error: listError } = await supabaseAdmin.auth.admin.listUsers()
  
  if (listError) {
    console.error('Error listing users:', listError)
    process.exit(1)
  }

  const usersToDelete = users.users.filter(u => emails.includes(u.email!))

  if (usersToDelete.length === 0) {
    console.log('No matching users found in Supabase Auth.')
    return
  }

  console.log(`Found ${usersToDelete.length} users in Supabase Auth to delete.`)

  for (const user of usersToDelete) {
    console.log(`Deleting ${user.email} (ID: ${user.id})...`)
    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(user.id)
    if (deleteError) {
      console.error(`Failed to delete ${user.email}:`, deleteError)
    } else {
      console.log(`Successfully deleted ${user.email} from Supabase Auth.`)
    }
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
