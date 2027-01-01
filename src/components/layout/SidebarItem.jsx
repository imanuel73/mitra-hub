import { Link, useLocation } from 'react-router-dom'

export default function SidebarItem({ item, onNavigasi }) {
  const Ikon = item.ikon
  const { pathname } = useLocation()
  const aktif =
    pathname === item.path ||
    Boolean(item.awalan && pathname.startsWith(item.awalan))

  return (
    <Link
      to={item.path}
      onClick={onNavigasi}
      title={item.keterangan}
      aria-current={aktif ? 'page' : undefined}
      className={[
        'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
        aktif
          ? 'bg-accent text-white shadow-lg shadow-accent/20'
          : 'text-on-dark-muted hover:bg-sidebar-surface hover:text-on-dark',
      ].join(' ')}
    >
      {Ikon && <Ikon className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />}
      <span className="truncate">{item.label}</span>
    </Link>
  )
}
