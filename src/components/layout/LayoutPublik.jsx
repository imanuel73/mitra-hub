import { Link, NavLink } from 'react-router-dom'
import { ArrowRight, LogIn, LayoutDashboard } from 'lucide-react'
import Brand from '../ui/Brand'
import { useAuth } from '../../context/AuthContext'
import { PERAN } from '../../constants/peran'

// Kerangka halaman publik (halaman depan, repository, detail publik).
export default function LayoutPublik({ children }) {
  const { pengguna } = useAuth()
  const peran = pengguna ? PERAN[pengguna.peran] : null

  return (
    <div className="flex min-h-screen flex-col bg-app">
      <a
        href="#konten-publik"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <header className="bg-sidebar">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="MITRA HUB — Halaman depan">
            <Brand />
          </Link>

          <nav aria-label="Navigasi utama" className="flex items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-sidebar-surface text-on-dark'
                    : 'text-on-dark-muted hover:text-on-dark'
                }`
              }
            >
              Beranda
            </NavLink>
            <NavLink
              to="/repository"
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-sidebar-surface text-on-dark'
                    : 'text-on-dark-muted hover:text-on-dark'
                }`
              }
            >
              Repository
            </NavLink>
            <NavLink
              to="/usulan"
              end
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-sidebar-surface text-on-dark'
                    : 'text-on-dark-muted hover:text-on-dark'
                }`
              }
            >
              Usulan
            </NavLink>
            <NavLink
              to="/usulan/status"
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-sidebar-surface text-on-dark'
                    : 'text-on-dark-muted hover:text-on-dark'
                }`
              }
            >
              Cek Status Usulan
            </NavLink>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {pengguna ? (
              <Link
                to={peran.dashboardPath}
                className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                <LayoutDashboard className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                Dashboard
                <span className="hidden text-white/80 sm:inline">· {pengguna.nama}</span>
              </Link>
            ) : (
              <Link
                to="/masuk"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                <LogIn className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                Masuk
              </Link>
            )}
          </div>
        </div>
      </header>

      <main id="konten-publik" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-line bg-app px-4 py-8 text-center text-xs text-ink-muted sm:px-6">
        <p className="font-semibold text-ink">MITRA HUB</p>
        <p className="mt-1">
          Menghubungkan Kajian, Membangun Kolaborasi, Menguatkan Kebijakan.
        </p>
        <p className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <Link
            to="/repository"
            className="inline-flex items-center gap-1.5 font-semibold text-accent hover:text-accent-hover"
          >
            Jelajahi repository kajian
            <ArrowRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
          </Link>
          <Link
            to="/usulan"
            className="inline-flex items-center gap-1.5 font-semibold text-accent hover:text-accent-hover"
          >
            Ajukan usulan kajian
            <ArrowRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
          </Link>
          <Link
            to="/usulan/status"
            className="font-semibold text-ink-muted hover:text-ink"
          >
            Cek status usulan
          </Link>
        </p>
      </footer>
    </div>
  )
}
