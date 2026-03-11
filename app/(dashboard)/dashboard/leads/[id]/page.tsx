import { prisma } from '@/lib/data/db'
import { notFound, redirect } from 'next/navigation'
import { LeadStatus } from '@/lib/generated/prisma/enums'
import { createPaymentRequest, sendPaymentEmail, deletePaymentRequest } from '@/actions/payments'
import CopyBtn from '@/components/ui/CopyBtn'

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: { paymentRequests: { orderBy: { createdAt: 'desc' } } }
  })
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

      {/* Paiements */}
      <div className="mt-10 border-t pt-6">
        <h2 className="text-lg font-light mb-4">Paiements</h2>

        {/* Générer un lien */}
        <form
          action={async (formData) => {
            'use server'
            const amount = parseFloat(formData.get('amount') as string)
            await createPaymentRequest(id, amount)
          }}
          className="flex gap-3 items-end mb-6"
        >
          <div className="flex flex-col gap-1">
            <label htmlFor="amount" className="text-sm text-gray-600">Montant (€)</label>
            <input
              id="amount"
              name="amount"
              type="number"
              min="1"
              step="0.01"
              required
              inputMode='decimal'
              className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand w-32"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-brand text-white text-sm hover:bg-[#0e7490] transition"
          >
            Générer un lien
          </button>
        </form>

        {/* Liste des paiements */}
        {lead.paymentRequests.length === 0 ? (
          <p className="text-sm text-gray-400">Aucun paiement généré</p>
        ) : (
          <div className="flex flex-col gap-3">
            {lead.paymentRequests.map((payment) => (
              <div key={payment.id} className="border rounded-xl p-4 flex flex-col md:flex-row justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium">{(payment.amount / 100).toFixed(2)}€</p>
                  <p className="text-xs text-gray-400">{new Date(payment.createdAt).toLocaleDateString()}</p>
                  <PaymentStatusBadge status={payment.status} />
                </div>

                <div className="flex flex-col md:flex-col gap-2 items-start md:items-center">
                  {payment.link && (
                    <>
                      <CopyBtn text={payment.link} />
                      <div className="flex flex-col md:flex-row gap-2 items-start md:items-center w-full">
                        <a
                          href={payment.link}
                          target="_blank"
                          className="w-full px-3 py-1.5 rounded-lg border text-xs hover:bg-gray-50 transition text-center"
                          >
                          Voir le lien
                        </a>
                        <form className='w-full' action={async () => {
                          'use server'
                          await sendPaymentEmail(payment.id)
                        }}>
                          <button
                            type="submit"
                            className="w-full px-3 py-1.5 rounded-lg bg-brand text-white text-xs hover:bg-[#0e7490] transition"
                          >
                            Envoyer par email
                          </button>
                        </form>
                        <form className='w-full' action={async () => {
                          'use server'
                          await deletePaymentRequest(payment.id, id)
                        }}>
                          <button
                            type="submit"
                            className="px-3 py-1.5 rounded-lg border border-red-200 text-red-500 text-xs hover:bg-red-50 transition w-full"
                          >
                            Supprimer
                          </button>
                        </form>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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

  function PaymentStatusBadge({ status }: { status: string }) {
    const config: Record<string, { label: string; style: string }> = {
      NOUVEAU:    { label: "Nouveau",    style: "text-blue-600"   },
      EN_ATTENTE: { label: "En attente", style: "text-yellow-600" },
      PAYE:       { label: "Payé",       style: "text-green-600"  },
    }

    const { label, style } = config[status] ?? { label: status, style: "text-gray-500" }

    return <span className={`text-xs font-medium ${style}`}>{label}</span>
  }