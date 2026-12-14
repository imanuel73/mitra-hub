import { useLocation } from 'react-router-dom'
import { Menu, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { cariMenuDariPath } from '../../constants/menu'

export default function Topbar({ peran, onBukaMenu }) {
  const { pathname } = useLocation()
  const { pengguna } = useAuth()
  const { modeGelap, gantiTema } = useTheme()
  const menuAktif = cariMenuDariPath(pathname)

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

        <div className="flex items-center gap-2.5 border-l border-sidebar-line pl-3">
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
        </div>
      </div>
    </header>
  )
}
