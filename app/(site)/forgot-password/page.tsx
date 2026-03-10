
'use client'

import { useState } from 'react'
import { authClient } from '@/lib/auth/auth-client'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    await authClient.requestPasswordReset({
      email,
      redirectTo: '/reset-password',
    })
    setSent(true)
    setIsLoading(false)
  }

  if (sent) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-2xl shadow p-8 w-full max-w-sm text-center">
        <p className="text-gray-600 text-sm">Un email a été envoyé à <span className="font-medium">{email}</span></p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-2xl shadow p-8 w-full max-w-sm">
        <h1 className="text-2xl font-light mb-2 text-center">Mot de passe oublié</h1>
        <p className="text-sm text-gray-500 text-center mb-6">On t'envoie un lien de réinitialisation</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm text-gray-600">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-brand text-white text-sm hover:bg-[#0e7490] transition disabled:opacity-50"
          >
            {isLoading ? 'Envoi...' : 'Envoyer le lien'}
          </button>
        </form>
      </div>
    </div>
  )
}