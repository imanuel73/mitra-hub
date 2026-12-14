const GAYA_DASAR =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60'

const VARIAN = {
  utama: 'bg-accent text-white hover:bg-accent-hover',
  kedua: 'border border-line bg-surface text-ink hover:bg-surface-muted',
  halus: 'text-ink-muted hover:bg-surface-muted hover:text-ink',
}

const UKURAN = {
  kecil: 'px-3.5 py-1.5 text-xs',
  sedang: 'px-5 py-2.5 text-sm',
}

export default function Button({
  varian = 'utama',
  ukuran = 'sedang',
  Ikon,
  IkonKanan,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type="button"
      className={`${GAYA_DASAR} ${VARIAN[varian] ?? VARIAN.utama} ${UKURAN[ukuran] ?? UKURAN.sedang} ${className}`}
      {...props}
    >
      {Ikon && <Ikon className="size-4" strokeWidth={1.75} aria-hidden="true" />}
      {children}
      {IkonKanan && (
        <IkonKanan className="size-4" strokeWidth={1.75} aria-hidden="true" />
      )}
    </button>
  )
}
