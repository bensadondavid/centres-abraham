// scripts/create-admin.ts
import 'dotenv/config'
import { auth } from '../lib/auth/auth'

async function main() {
  await auth.api.signUpEmail({
    body: {
      email: 'davidbensadon@sfr.fr',
      password: 'David20012000',
      name: 'Admin',
    }
  })
  console.log('Admin créé ✓')
}

main().catch(console.error).finally(() => process.exit())