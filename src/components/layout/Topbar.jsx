import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, KeyRound, LogOut, Menu, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { cariMenuDariPath } from '../../constants/menu'
import DropdownNotifikasi from './DropdownNotifikasi'
import { PATH_UBAH_KATA_SANDI } from '../../constants/keamanan'

export default function Topbar({ peran, onBukaMenu }) {
  const { pathname } = useLocation()
  const { pengguna, keluar } = useAuth()
  const { modeGelap, gantiTema } = useTheme()
  const menuAktif = cariMenuDariPath(pathname)
  const [profilTerbuka, setProfilTerbuka] = useState(false)
  const profilRef = useRef(null)

  useEffect(() => {
    setProfilTerbuka(false)
  }, [pathname])

  useEffect(() => {
    if (!profilTerbuka) return undefined

    const tanganiKlik = (event) => {
      if (profilRef.current && !profilRef.current.contains(event.target)) {
        setProfilTerbuka(false)
      }
    }
    const tanganiTombol = (event) => {
      if (event.key === 'Escape') setProfilTerbuka(false)
    }
    document.addEventListener('mousedown', tanganiKlik)
    document.addEventListener('keydown', tanganiTombol)
    return () => {
      document.removeEventListener('mousedown', tanganiKlik)
      document.removeEventListener('keydown', tanganiTombol)
    }
  }, [profilTerbuka])

  return (
    <header className="sticky top-0 z-30 border-b border-sidebar-line bg-sidebar/95 backdrop-blur">
      <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onBukaMenu}
          className="grid size-9 shrink-0 place-items-center rounded-full text-on-dark-muted transition-colors hover:bg-sidebar-surface hover:text-on-dark focus-visible:outline-on-dark lg:hidden"
          aria-label="Buka menu navigasi"
          aria-controls="menu-samping"
        >
          <Menu className="size-5" strokeWidth={1.5} aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-on-dark-muted">
            {peran.label}
          </p>
          <p className="truncate text-sm font-semibold text-on-dark">
            {menuAktif ? menuAktif.label : 'Dashboard'}
          </p>
        </div>

        <button
          type="button"
          onClick={gantiTema}
          aria-pressed={modeGelap}
          aria-label={modeGelap ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          className="grid size-9 shrink-0 place-items-center rounded-full text-on-dark-muted transition-colors hover:bg-sidebar-surface hover:text-on-dark focus-visible:outline-on-dark"
        >
          {modeGelap ? (
            <Sun className="size-4" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Moon className="size-4" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>

        <DropdownNotifikasi />

        <div
          ref={profilRef}
          className="relative flex items-center border-l border-sidebar-line pl-3"
        >
          <button
            type="button"
            onClick={() => setProfilTerbuka((sebelumnya) => !sebelumnya)}
            aria-haspopup="menu"
            aria-expanded={profilTerbuka}
            aria-controls="menu-profil"
            className="flex items-center gap-2.5 rounded-full px-1 py-0.5 text-left transition-colors hover:bg-sidebar-surface focus-visible:outline-on-dark"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent/15 text-[11px] font-bold text-accent">
              {peran.singkatan}
            </span>
            <span className="hidden leading-tight sm:block">
              <span className="block text-xs font-semibold text-on-dark">
                {pengguna?.nama ?? peran.label}
              </span>
              <span className="block text-[10px] text-on-dark-muted">
                {peran.label}
              </span>
            </span>
            <ChevronDown
              className="size-3.5 shrink-0 text-on-dark-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>

          {profilTerbuka && (
            <div
              id="menu-profil"
              role="menu"
              aria-label="Menu profil"
              className="absolute right-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-xl border border-sidebar-line bg-sidebar-surface py-1 shadow-2xl"
            >
              <Link
                to={PATH_UBAH_KATA_SANDI}
                role="menuitem"
                onClick={() => setProfilTerbuka(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-on-dark transition-colors hover:bg-sidebar focus-visible:outline-on-dark"
              >
                <KeyRound className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                Ubah Kata Sandi
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfilTerbuka(false)
                  keluar()
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-on-dark transition-colors hover:bg-sidebar focus-visible:outline-on-dark"
              >
                <LogOut className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                Keluar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
