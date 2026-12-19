import { Link } from 'react-router-dom'
import Brand from '../ui/Brand'
import SidebarItem from './SidebarItem'
import { LogOut } from 'lucide-react'
import { MENU_PER_PERAN } from '../../constants/menu'
import { useAuth } from '../../context/AuthContext'

export default function Sidebar({ peran, onNavigasi }) {
  const grupMenu = MENU_PER_PERAN[peran.kunci] ?? []
  const { pengguna, keluar } = useAuth()

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="border-b border-sidebar-line px-5 py-5">
        <Link to={peran.dashboardPath} onClick={onNavigasi} aria-label="Ke dashboard">
          <Brand />
        </Link>
        <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-on-dark-muted">
          Modul Kurator dan Verifikator
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2" aria-label="Menu utama">
        {grupMenu.map((grup) => (
          <div key={grup.judul} className="pb-1">
            <p className="px-3 pb-1.5 pt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-on-dark-muted/70">
              {grup.judul}
            </p>
            <ul className="space-y-1">
              {grup.item.map((item) => (
                <li key={item.id}>
                  <SidebarItem item={item} onNavigasi={onNavigasi} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-line px-4 py-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent/15 text-[11px] font-bold text-accent">
            {peran.singkatan}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-xs font-semibold text-on-dark">
              {pengguna?.nama ?? peran.label}
            </p>
            <p className="truncate text-[10px] text-on-dark-muted">
              {pengguna?.email ?? 'Sesi contoh'}
            </p>
          </div>
        </div>
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-on-dark-muted/70">
          {peran.label}
          {pengguna?.opdNama ? ` — ${pengguna.opdNama}` : ''}
        </p>
        <button
          type="button"
          onClick={() => {
            onNavigasi?.()
            keluar()
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-sidebar-line px-3 py-2 text-[11px] font-semibold text-on-dark-muted transition-colors hover:border-accent/50 hover:text-on-dark focus-visible:outline-on-dark"
        >
          <LogOut className="size-3.5" strokeWidth={2} aria-hidden="true" />
          Keluar
        </button>
      </div>
    </div>
  )
}
