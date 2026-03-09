import NavBar from '@/components/public/Navbar'
import Footer from "@/components/public/Footer"
import WhatsappBtn from "@/components/ui/WhatsappBtn"

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavBar />
      <main className="antialiased">
        {children}
      </main>
      <WhatsappBtn />
      <Footer />
    </>
  )
}