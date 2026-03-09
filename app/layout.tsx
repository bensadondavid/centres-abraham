import type { Metadata } from "next"
import '@/app/globals.css'

export const metadata: Metadata = {
  title: "Centres Abraham",
  description: "Centre de circoncision",
  icons: '/logo-centres-abraham.webp'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        {children}
      </body>
    </html>
  )
}