'use client'

import { usePathname } from 'next/navigation'

export default function LeadFilters({
  currentStatus,
  currentQ,
}: {
  currentStatus?: string
  currentQ?: string
}) {
  const pathname = usePathname()

  return (
    <form action={pathname} method="GET" className="flex flex-col md:flex-row gap-3">
      <input
        type="text"
        name="q"
        placeholder="Rechercher nom, email, téléphone..."
        defaultValue={currentQ ?? ''}
        className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand w-full md:w-72"
      />

      <select
        name="status"
        defaultValue={currentStatus ?? ''}
        className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand w-full md:w-48"
      >
        <option value="">Tous les statuts</option>
        <option value="NOUVEAU">Nouveau</option>
        <option value="A_CONTACTER">À contacter</option>
        <option value="LIEN_ENVOYE">Lien envoyé</option>
        <option value="PAYE">Payé</option>
        <option value="ANNULE">Annulé</option>
      </select>

      <button
        type="submit"
        className="px-4 py-2 rounded-lg bg-brand text-brand-foreground text-sm font-medium hover:opacity-90 transition"
      >
        Filtrer
      </button>

      {(currentQ || currentStatus) && (
        <a
          href={pathname}
          className="px-4 py-2 rounded-lg border text-sm hover:bg-gray-50 transition text-center"
        >
          Réinitialiser
        </a>
      )}
    </form>
  )
}