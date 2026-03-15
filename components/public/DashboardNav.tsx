"use client"

import Link from "next/link"
import Image from "next/image"
import LogoutBtn from "./LogOut"
import { usePathname } from "next/navigation"

export default function DashboardNav() {

  const scrollToTop = ()=>(window.scrollTo({top : 0, behavior : "smooth"}))

  const pathName = usePathname()

  return (

    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur-md border-b border-border p-5 flex justify-between">
                {/* Logo */}
                <Link href="/dashboard" className="flex flex-row gap-2 items-center" onClick={scrollToTop}>
                <Image
                    src="/logo-centres-abraham.webp"
                    alt="logo-centres-abraham"
                    width={40}
                    height={40}
                    priority
                />
                <p className="font-bold">Centres Abraham</p>
                </Link>
                {pathName.startsWith('/dashboard') ? <LogoutBtn /> : null } 
    </header>

  )
}