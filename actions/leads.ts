'use server'

import { prisma } from '@/lib/data/db'
import { auth } from '@/lib/auth/auth'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import * as z from 'zod'
import { LeadStatus } from '@/lib/generated/prisma/enums'

const updateLeadSchema = z.object({
  firstName:       z.string().min(1).max(50).trim(),
  lastName:        z.string().min(1).max(50).trim(),
  phone:           z.string().min(6).max(20).trim(),
  email:           z.string().email().max(50).trim().toLowerCase(),
  weightKg:        z.coerce.number().positive().optional(),
  internalComment: z.string().max(1000).trim().optional(),
  status:          z.nativeEnum(LeadStatus),
})

export async function updateLead(id: string, formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Non autorisé')

  const parsed = updateLeadSchema.safeParse({
    firstName:       formData.get('firstName'),
    lastName:        formData.get('lastName'),
    phone:           formData.get('phone'),
    email:           formData.get('email'),
    weightKg:        formData.get('weightKg') || undefined,
    internalComment: formData.get('internalComment') || undefined,
    status:          formData.get('status'),
  })

  if (!parsed.success) throw new Error('Données invalides')

  await prisma.lead.update({
    where: { id },
    data: {
      firstName:       parsed.data.firstName,
      lastName:        parsed.data.lastName,
      phone:           parsed.data.phone,
      email:           parsed.data.email,
      weightKg:        parsed.data.weightKg ?? null,
      internalComment: parsed.data.internalComment ?? null,
      status:          parsed.data.status,
    },
  })

  redirect('/dashboard/leads')
}

export async function deleteLead(id: string) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Non autorisé')

  await prisma.lead.delete({ where: { id } })
  redirect('/dashboard/leads')
}