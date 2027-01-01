export default function KartuStatistik({ label, nilai, keterangan, Ikon, sorotan = false }) {
  return (
    <div className="rounded-card border border-sidebar-line bg-sidebar-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-on-dark-muted">
          {label}
        </p>
        {Ikon && (
          <Ikon
            className="size-4 shrink-0 text-on-dark-muted"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        )}
      </div>
      <p
        className={`mt-4 text-3xl font-bold tabular-nums ${
          sorotan ? 'text-accent' : 'text-on-dark'
        }`}
      >
        {nilai}
      </p>
      {keterangan && (
        <p className="mt-1 text-xs text-on-dark-muted">{keterangan}</p>
      )}
    </div>
  )
}
