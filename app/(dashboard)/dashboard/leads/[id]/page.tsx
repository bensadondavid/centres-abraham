import { prisma } from '@/lib/data/db'
import { notFound, redirect } from 'next/navigation'
import { LeadStatus } from '@/lib/generated/prisma/enums'

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const lead = await prisma.lead.findUnique({ where: { id } })
  if (!lead) notFound()

  async function updateLead(formData: FormData) {
    'use server'
    const weightRaw = formData.get('weightKg') as string
    await prisma.lead.update({
      where: { id },
      data: {
        firstName:       formData.get('firstName') as string,
        lastName:        formData.get('lastName')  as string,
        phone:           formData.get('phone')     as string,
        email:           formData.get('email')     as string,
        weightKg:        weightRaw ? parseFloat(weightRaw) : null,
        internalComment: formData.get('internalComment') as string || null,
        status:          formData.get('status') as LeadStatus,
      },
    })
    redirect('/dashboard/leads')
  }

  async function deleteLead() {
    'use server'
    await prisma.lead.delete({ where: { id } })
    redirect('/dashboard/leads')
  }

  return (
    <div className="max-w-2xl mx-auto mt-35 px-4 py-6">

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl md:text-3xl font-light">
          <span className="text-brand">{lead.firstName} {lead.lastName}</span>
        </h1>
        <form action={deleteLead}>
          <button
            type="submit"
            className="text-sm text-red-500 border border-red-200 px-3 py-1.5 rounded-xl hover:bg-red-50 transition"
          >
            Supprimer
          </button>
        </form>
      </div>

      {/* Form */}
      <form action={updateLead} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field name="firstName" label="Prénom"  defaultValue={lead.firstName ?? ''} required />
          <Field name="lastName"  label="Nom"     defaultValue={lead.lastName  ?? ''} required />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field name="phone" label="Téléphone" type="tel"   defaultValue={lead.phone ?? ''} />
          <Field name="email" label="Email"     type="email" defaultValue={lead.email ?? ''} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field name="weightKg" label="Poids (kg)" type="number" defaultValue={lead.weightKg?.toString() ?? ''} />
          <div className="flex flex-col gap-1">
            <label htmlFor="status" className="text-sm text-gray-600">Statut</label>
            <select
              id="status"
              name="status"
              defaultValue={lead.status}
              className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
            >
              <option value="NOUVEAU">Nouveau</option>
              <option value="A_CONTACTER">À contacter</option>
              <option value="LIEN_ENVOYE">Lien envoyé</option>
              <option value="PAYE">Payé</option>
              <option value="ANNULE">Annulé</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="internalComment" className="text-sm text-gray-600">Commentaire interne</label>
          <textarea
            id="internalComment"
            name="internalComment"
            rows={3}
            defaultValue={lead.internalComment ?? ''}
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand resize-none"
          />
        </div>

        <div className="flex justify-between items-center mt-2">
          <p className="text-xs text-gray-400">Créé le {new Date(lead.createdAt).toLocaleDateString()}</p>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-brand text-white text-sm hover:bg-[#0e7490] transition"
          >
            Sauvegarder
          </button>
        </div>
      </form>

    </div>
  )
}

function Field({ name, label, type = 'text', defaultValue = '', required = false }: {
  name: string
  label: string
  type?: string
  defaultValue?: string
  required?: boolean
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm text-gray-600">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
      />
    </div>
  )
}