'use server'

import { prisma } from '@/lib/data/db'
import { revalidatePath } from 'next/cache'

export async function createLead(formData: FormData) {
  const weightRaw = formData.get('weightKg') as string

  await prisma.lead.create({
    data: {
      firstName:       formData.get('firstName') as string,
      lastName:        formData.get('lastName')  as string,
      phone:           formData.get('phone')     as string,
      email:           formData.get('email')     as string,
      weightKg:        weightRaw ? parseFloat(weightRaw) : null,
      internalComment: formData.get('internalComment') as string || null,
    },
  })

  revalidatePath('/dashboard/leads')
}