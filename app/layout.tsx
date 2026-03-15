import type { Metadata } from "next"
import '@/app/globals.css'

export const metadata: Metadata = {
  
  title: {
    default: "Centres Abraham",
    template: "%s | Centres Abraham",
  },

  description:
      "Service d'accompagnement pour la circoncision médicale en France. Orientation vers des médecins spécialisés et suivi personnalisé.",

    keywords: [
      "circoncision médicale",
      "circoncision france",
      "circoncision médecin",
      "circoncision médicale paris",
      "circoncision médicale adulte",
    ],

  authors: [{ name: "Centres Abraham" }],

  creator: "Centres Abraham",

  publisher: "Centres Abraham",

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },


  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "https://centres-abraham.fr",
    siteName: "Centres Abraham",
    title: "Centres Abraham",
    description:
      "Service d'accompagnement pour la circoncision médicale en France. Orientation vers des médecins spécialisés.",
    images: [
      {
        url: "/logo-centres-abraham.webp",
        width: 1200,
        height: 630,
        alt: "Centres Abraham",
      },
    ],
  },

  icons: {
    icon: "/logo-centres-abraham.webp",
    apple: "/logo-centres-abraham.webp",
  },

  metadataBase: new URL("https://centres-abraham.fr"),

  alternates: {
    canonical: "/",
  },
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