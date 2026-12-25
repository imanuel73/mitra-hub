import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import MobileDrawer from './MobileDrawer'
import { useAuth } from '../../context/AuthContext'
import { periksaPengingatAntrean } from '../../services/notifikasiService'

export default function AppShell() {
  const { pathname } = useLocation()
  const { peran, refreshUser } = useAuth()
  const [menuTerbuka, setMenuTerbuka] = useState(false)

  useEffect(() => {
    setMenuTerbuka(false)
  }, [pathname])

  useEffect(() => {
    periksaPengingatAntrean()
  }, [])

  // Segarkan data pengguna dari data master setiap berpindah halaman.
  useEffect(() => {
    refreshUser()
  }, [pathname, refreshUser])

  return (
    <div className="flex min-h-screen bg-app">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <aside className="sticky top-0 hidden h-screen w-[18rem] shrink-0 lg:block">
        <Sidebar peran={peran} />
      </aside>

      <MobileDrawer terbuka={menuTerbuka} onTutup={() => setMenuTerbuka(false)}>
        <div id="menu-samping" className="h-full">
          <Sidebar peran={peran} onNavigasi={() => setMenuTerbuka(false)} />
        </div>
      </MobileDrawer>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar peran={peran} onBukaMenu={() => setMenuTerbuka(true)} />

        <main
          id="konten-utama"
          className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-line px-4 py-4 text-center text-xs text-ink-muted sm:px-6 lg:px-8">
          MITRA HUB — Menghubungkan Kajian, Membangun Kolaborasi, Menguatkan
          Kebijakan.
        </footer>
      </div>
    </div>
  )
}
