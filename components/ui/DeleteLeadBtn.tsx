'use client'

import { Trash2 } from "lucide-react"
import { useState } from "react"
import { deleteLead } from "@/actions/leads"
import { useRouter } from "next/navigation"

export default function DeleteLeadBtn({ id }: { id: string}) {
  const router = useRouter()
  const [confirm, setConfirm] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    setLoading(true)
    await deleteLead(id)
    router.push('/dashboard/leads')
  }

  if (confirm) {
    return (
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-gray-500">Confirmer ?</span>
        <div className="flex flex-row items-center gap-2">
          <button
            onClick={handleDelete}
            disabled={loading}
            className="text-sm text-red-500 border border-red-200 px-3 py-1.5 rounded-xl hover:bg-red-50 transition disabled:opacity-50"
          >
            {loading ? 'Suppression...' : 'Supprimer'}
          </button>
          <button
            onClick={() => setConfirm(false)}
            className="text-sm text-gray-400 border px-3 py-1.5 rounded-xl hover:bg-gray-50 transition"
          >
            Annuler
          </button>
          </div>
      </div>
    )
  }

  return (
    <button
      onClick={() => setConfirm(true)}
      className="text-sm text-red-500 border border-red-200 px-3 py-1.5 rounded-xl hover:bg-red-50 transition flex items-center gap-2"
    >
      <Trash2 className="w-4 h-4" />
      Supprimer
    </button>
  )
}