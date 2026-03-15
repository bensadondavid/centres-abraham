import { prisma } from '@/lib/data/db'
import { auth } from '@/lib/auth/auth'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import NewLeadBtn from '@/components/public/NewLeadBtn'
import LeadFilters from '@/components/public/LeadFilters'
import { LeadStatus } from '@/lib/generated/prisma/enums'

const PER_PAGE = 50

export default async function Leads({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; q?: string }>
}) {
  await requireAuth()

  const { page, status, q } = await searchParams

  const parsedPage = Number(page)
  const currentPage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1
  const skip = (currentPage - 1) * PER_PAGE

  const validStatuses = new Set(Object.values(LeadStatus))
  const safeStatus = status && validStatuses.has(status as LeadStatus)
    ? (status as LeadStatus)
    : undefined

  const trimmedQuery = q?.trim()

  const where = {
    ...(safeStatus && { status: safeStatus }),
    ...(trimmedQuery && {
      OR: [
        { lastName: { startsWith: trimmedQuery, mode: 'insensitive' as const } },
        { email: { startsWith: trimmedQuery, mode: 'insensitive' as const } },
        { phone: { startsWith: trimmedQuery, mode: 'insensitive' as const } },
      ],
    }),
  }

  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: PER_PAGE,
    }),
    prisma.lead.count({ where }),
  ])

  const totalPages = Math.ceil(total / PER_PAGE)

  return (
    <div>
      {/* Title */}
      <div className="w-full h-fit flex flex-row justify-between items-center mt-35 px-6">
        <h1 className="text-xl md:text-3xl font-light">Dashboard <span className="text-brand">Leads</span></h1>
        <NewLeadBtn />
      </div>

      {/* Filters */}
      <div className="px-4 md:px-6 mt-4">
        <LeadFilters currentStatus={safeStatus} currentQ={trimmedQuery} />
      </div>

      {/* Table desktop */}
      <div className='py-5 px-4 hidden md:block overflow-x-auto'>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr className="text-left text-gray-600">
              <th className="px-4 py-3 font-medium">Nom</th>
              <th className="px-4 py-3 font-medium">Prénom</th>
              <th className="px-4 py-3 font-medium">Téléphone</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Poids</th>
              <th className="px-4 py-3 font-medium">Statut</th>
              <th className="px-4 py-3 font-medium">Créé le</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id} className="border-b last:border-none hover:bg-gray-50 transition">
                <td className="px-4 py-3 font-medium text-gray-900">
                  <Link href={`/dashboard/leads/${lead.id}`} className="hover:underline">
                    {lead.lastName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-gray-600">{lead.firstName}</td>
                <td className="px-4 py-3 text-gray-600">{lead.phone}</td>
                <td className="px-4 py-3 text-gray-600">{lead.email}</td>
                <td className="px-4 py-3 text-gray-600">{lead.weightKg ? `${lead.weightKg} kg` : "-"}</td>
                <td className="px-4 py-3"><StatusBadge status={lead.status} /></td>
                <td className="px-4 py-3 text-gray-500">{new Date(lead.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {leads.length === 0 && (
          <p className="text-center text-gray-400 py-10 text-sm">Aucun lead trouvé</p>
        )}
      </div>

      {/* Cards mobile */}
      <div className='py-5 px-4 flex flex-col gap-3 md:hidden'>
        {leads.map((lead) => (
          <Link
            key={lead.id}
            href={`/dashboard/leads/${lead.id}`}
            className="block border rounded-xl p-4 bg-white"
          >
            <div className="flex justify-between items-start">
              <p className="font-medium text-brand">{lead.firstName} {lead.lastName}</p>
              <span className="text-xs text-gray-400">{new Date(lead.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="mt-2 flex flex-col gap-1 text-sm text-gray-600">
              <p>{lead.phone}</p>
              <p>{lead.email}</p>
              <div className="flex justify-between mt-1">
                <span>{lead.weightKg ? `${lead.weightKg} kg` : "-"}</span>
                <StatusBadge status={lead.status} />
              </div>
            </div>
          </Link>
        ))}

        {leads.length === 0 && (
          <p className="text-center text-gray-400 py-10 text-sm">Aucun lead trouvé</p>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 pb-8 px-4">
          <PaginationBtn href={`?page=${currentPage - 1}${safeStatus ? `&status=${safeStatus}` : ''}${trimmedQuery ? `&q=${encodeURIComponent(trimmedQuery)}` : ''}`} disabled={currentPage <= 1}>
            ←
          </PaginationBtn>

          <span className="text-sm text-gray-500">
            {currentPage} / {totalPages}
          </span>

          <PaginationBtn href={`?page=${currentPage + 1}${safeStatus ? `&status=${safeStatus}` : ''}${trimmedQuery ? `&q=${encodeURIComponent(trimmedQuery)}` : ''}`} disabled={currentPage >= totalPages}>
            →
          </PaginationBtn>
        </div>
      )}
    </div>
  )
}

async function requireAuth() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    notFound()
  }

  return session
}

function PaginationBtn({ href, disabled, children }: { href: string; disabled: boolean; children: React.ReactNode }) {
  if (disabled) return (
    <span className="px-3 py-1.5 rounded-lg border text-sm text-gray-300 cursor-not-allowed">{children}</span>
  )
  return (
    <Link href={href} className="px-3 py-1.5 rounded-lg border text-sm hover:bg-gray-50 transition">{children}</Link>
  )
}

function StatusBadge({ status }: { status: LeadStatus }) {
  const config: Record<string, { label: string; style: string }> = {
    NOUVEAU:      { label: "Nouveau",     style: "text-blue-600"   },
    A_CONTACTER:  { label: "À contacter", style: "text-yellow-600" },
    LIEN_ENVOYE:  { label: "Lien envoyé", style: "text-purple-600" },
    PAYE:         { label: "Payé",        style: "text-green-600"  },
    ANNULE:       { label: "Annulé",      style: "text-red-500"    },
  }

  const { label, style } = config[status] ?? { label: status, style: "text-gray-500" }

  return (
    <span className={`text-xs font-medium ${style}`}>{label}</span>
  )
}