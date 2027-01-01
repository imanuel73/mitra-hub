import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Paginasi({
  halaman = 1,
  totalHalaman = 1,
  onGanti,
  label = 'halaman',
}) {
  if (totalHalaman <= 1) return null

  const tombol =
    'inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

  return (
    <nav
      aria-label="Navigasi halaman"
      className="mt-4 flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-xs text-ink-muted" aria-live="polite">
        Halaman <span className="font-semibold text-ink">{halaman}</span> dari{' '}
        {totalHalaman} {label}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={tombol}
          onClick={() => onGanti?.(halaman - 1)}
          disabled={halaman <= 1}
        >
          <ChevronLeft className="size-3.5" strokeWidth={2} aria-hidden="true" />
          Sebelumnya
        </button>
        <button
          type="button"
          className={tombol}
          onClick={() => onGanti?.(halaman + 1)}
          disabled={halaman >= totalHalaman}
        >
          Berikutnya
          <ChevronRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
