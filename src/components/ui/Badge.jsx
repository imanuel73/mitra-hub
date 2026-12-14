const NADA = {
  netral: 'bg-surface-muted text-ink-muted ring-line',
  aksen: 'bg-accent/10 text-accent ring-accent/20',
  gelap: 'bg-sidebar-surface text-on-dark ring-sidebar-line',
}

export default function Badge({ children, nada = 'netral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${NADA[nada] ?? NADA.netral} ${className}`}
    >
      {children}
    </span>
  )
}
