// app/api/seed/route.ts
import { auth } from '@/lib/auth/auth'
import { prisma } from '@/lib/data/db'

export async function POST(request: Request) {
  const secret = request.headers.get('x-seed-secret')
  if (secret !== process.env.SEED_SECRET) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const existing = await prisma.user.findUnique({
    where: { email: process.env.ADMIN_EMAIL! }
  })

  if (existing) {
    return Response.json({ message: 'Admin déjà existant' })
  }

  await auth.api.signUpEmail({
    body: {
      email: process.env.ADMIN_EMAIL!,
      password: process.env.ADMIN_PASSWORD!,
      name: 'Admin',
    }
  })

  return Response.json({ message: 'Admin créé ✓' })
}