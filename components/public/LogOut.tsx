'use client'

import { signOut } from '@/lib/auth/auth-client'
import { useRouter } from 'next/navigation'

export default function LogoutBtn() {
  const router = useRouter()

  async function handleLogout() {
    await signOut()
    router.push('/login')
  }

  return (
    <button onClick={handleLogout} className='text-white text-xs bg-brand border rounded-xl flex items-center gap-2 p-2 hover:bg-[#0e7490] transition duration-300'>
      Se déconnecter
    </button>
  )
}