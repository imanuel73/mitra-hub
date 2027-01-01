export default function PageHeader({ label, judul, keterangan, aksi }) {
  return (
    <header className="mb-6">
      {label && (
        <p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-ink-muted">
          <span className="text-accent" aria-hidden="true">
            ●
          </span>
          {label}
        </p>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {judul}
          </h1>
          {keterangan && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
              {keterangan}
            </p>
          )}
        </div>
        {aksi && <div className="flex flex-wrap items-center gap-2">{aksi}</div>}
      </div>
    </header>
  )
}
