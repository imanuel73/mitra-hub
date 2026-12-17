import { CheckCircle2, CircleAlert } from 'lucide-react'

// Banner notifikasi hasil aksi. Dipakai halaman administrasi.
export default function Notifikasi({ notifikasi, onTutup }) {
  if (!notifikasi?.teks) return null
  const galat = notifikasi.jenis === 'galat'
  const Ikon = galat ? CircleAlert : CheckCircle2

  return (
    <div
      role={galat ? 'alert' : 'status'}
      className={`mb-4 flex items-start gap-2 rounded-xl border p-3 text-xs font-semibold ${
        galat
          ? 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
          : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
      }`}
    >
      <Ikon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span className="flex-1">{notifikasi.teks}</span>
      {onTutup && (
        <button
          type="button"
          onClick={onTutup}
          className="font-bold underline underline-offset-2"
        >
          Tutup
        </button>
      )}
    </div>
  )
}
