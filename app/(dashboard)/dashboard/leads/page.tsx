import { prisma } from '@/lib/data/db'
import { Plus } from 'lucide-react'
import Link from 'next/link'

export default async function Leads() {

    const leads = await prisma.lead.findMany({
        orderBy : {createdAt : "desc"}
    })
    console.log(leads)

  return (
    <div>
        {/* Title */}
        <div className="w-full h-fit flex flex-row justify-between items-center">
            <h1 className="text-xl md:text-3xl font-light">Dashboard <span className="text-brand">Leads</span></h1>
            <button className='text-white text-sm bg-brand border rounded-xl flex items-center gap-2 p-2 hover:bg-[#0e7490] transition duration-300'><Plus className='w-4'/><p className='flex flex-row flex-nowrap gap-1'>Ajouter<span className='hidden md:block'>un lead</span></p></button>  
        </div>

        {/* Table */}
        <div className='py-5'>
            <table className="w-full text-sm">
        
            <thead className="bg-gray-50 border-b">
            <tr className="text-left text-gray-600">
                <th className="px-4 py-3 font-medium"><Link href={""}>Nom</Link></th>
                <th className="px-4 py-3 font-medium"><Link href={""}>Prénom</Link></th>
                <th className="px-4 py-3 font-medium">Téléphone</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Poids</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium">Créé le</th>
                <th><button></button></th>
                <th><button></button></th>
            </tr>
            </thead>

            <tbody>
                {leads.map((lead) => (
                    <tr
                    key={lead.id}
                    className="border-b last:border-none hover:bg-gray-50 transition"
                    >
                    <td className="px-4 py-3 font-medium text-gray-900">
                        <Link
                        href={`/dashboard/leads/${lead.id}`}
                        className="hover:underline"
                        >
                        {lead.firstName} {lead.lastName}
                        </Link>
                    </td>

                     <td className="px-4 py-3 text-gray-600">
                        {lead.firstName}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                        {lead.phone}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                        {lead.email}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                        {lead.weightKg ? `${lead.weightKg} kg` : "-"}
                    </td>

                     <td className="px-4 py-3 text-gray-500">
                        {lead.status}
                    </td>
                    
                    <td className="px-4 py-3 text-gray-500">
                        {new Date(lead.createdAt).toLocaleDateString()}
                    </td>

                    </tr>
                    ))}
                </tbody>


            </table>
        </div>

    </div>
    
  )
}