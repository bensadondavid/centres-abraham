"use client"

import { useState, useTransition } from "react"
import { deletePaymentRequest } from "@/actions/payments"

export default function DeletePaymentBtn({
  paymentId,
  leadId,
}: {
  paymentId: string
  leadId: string
}) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    setError(null)

    startTransition(async () => {
      try {
        await deletePaymentRequest(paymentId, leadId)
      } catch (err) {
        const message = err instanceof Error
          ? err.message
          : "Impossible de supprimer ce paiement"

        setError(message)
      }
    })
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        className="px-3 py-1.5 rounded-lg border border-red-200 text-red-500 text-xs hover:bg-red-50 transition w-full disabled:opacity-50"
      >
        Supprimer
      </button>
      {error && (
        <p className="mt-2 text-xs text-red-500 text-center">{error}</p>
      )}
    </div>
  )
}