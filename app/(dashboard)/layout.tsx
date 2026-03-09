import type { Metadata } from "next";
import '@/app/globals.css'
import DashboardNav from '@/components/public/DashboardNav'


export const metadata: Metadata = {
  title: "Centres Abraham",
  description: "Centre de circoncision",
  icons : '/logo-centres-abraham.webp'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode; }>) {
  return (
    <html lang="fr">
      <body className="bg-surface-2 h-full w-full">
        <DashboardNav />
          <main>
            {children}
          </main>
      </body>
    </html>
  );
}
