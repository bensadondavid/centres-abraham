import DashboardNav from "@/components/public/DashboardNav"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-surface-2 min-h-screen">
      <DashboardNav />
      <main className="px-4 md:px-8 py-6">
        {children}
      </main>
    </div>
  )
}