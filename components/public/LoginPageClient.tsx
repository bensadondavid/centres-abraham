'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signIn } from '@/lib/auth/auth-client'
import { useRouter, useSearchParams } from 'next/navigation'

export default function LoginPageClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackURL = searchParams.get('callbackURL') ?? '/dashboard/leads'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    const { error } = await signIn.email({
      email,
      password,
      callbackURL,
    })

    if (error) {
      setError('Email ou mot de passe incorrect')
      setIsLoading(false)
      return
    }

    router.push(callbackURL)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white rounded-2xl shadow p-8 w-full max-w-sm">
        <h1 className="text-2xl font-light mb-6 text-center">
          Connexion <span className="text-brand">Dashboard</span>
        </h1>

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

          <div className="flex flex-col gap-1">
            <label htmlFor="password" className="text-sm text-gray-600">Mot de passe</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-brand text-white text-sm hover:bg-[#0e7490] transition disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {isLoading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
        <Link href="/forgot-password" className="text-xs text-gray-400 hover:text-brand text-center block mt-4">
          Mot de passe oublié ?
        </Link>
      </div>
    </div>
  )
}