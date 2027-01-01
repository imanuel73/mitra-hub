import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { PERAN } from '../constants/peran'

// Halaman penolakan akses untuk rute yang dibatasi perannya.
export default function AksesDitolak() {
  const { pengguna } = useAuth()

  return (
    <div className="grid min-h-screen place-items-center bg-app px-6 text-center">
      <div className="max-w-md">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-red-500/10 text-red-600 dark:text-red-300">
          <ShieldAlert className="size-7" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-accent">
          Akses Ditolak
        </p>
        <h1 className="mt-2 text-2xl font-bold text-ink">
          Anda tidak berwenang membuka halaman ini
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Halaman persetujuan publikasi hanya dapat dibuka oleh Admin Balitbang
          dan Super Admin. Operator OPD tidak dapat menyetujui dokumennya
          sendiri. Verifikator memeriksa dokumen dari halaman Tugas Saya.
        </p>
        <Link
          to={pengguna ? PERAN[pengguna.peran].dashboardPath : '/masuk'}
          className="mt-6 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          {pengguna ? 'Kembali ke dashboard' : 'Masuk ke MITRA HUB'}
        </Link>
      </div>
    </div>
  )
}
