import { Inbox } from 'lucide-react'

export default function PesanKosong({
  judul = 'Belum ada data',
  keterangan,
  Ikon = Inbox,
  aksi,
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-surface-muted text-ink-muted">
        <Ikon className="size-5" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <p className="mt-4 text-sm font-bold text-ink">{judul}</p>
      {keterangan && (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
          {keterangan}
        </p>
      )}
      {aksi && <div className="mt-4">{aksi}</div>}
    </div>
  )
}
