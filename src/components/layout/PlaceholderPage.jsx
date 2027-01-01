import { Link } from 'react-router-dom'
import { ArrowLeft, Construction } from 'lucide-react'
import PageHeader from './PageHeader'
import StatusBadge from '../ui/StatusBadge'

export default function PlaceholderPage({
  judul,
  keterangan,
  peran,
  sesi = 'sesi berikutnya',
}) {
  return (
    <>
      <PageHeader
        label={peran.label}
        judul={judul}
        keterangan={keterangan}
        aksi={<StatusBadge status="draft" />}
      />

      <div className="rounded-card border border-line bg-surface p-8 sm:p-10">
        <div className="mx-auto max-w-lg text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-accent/10 text-accent">
            <Construction className="size-6" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-lg font-bold text-ink">
            Halaman ini belum dibangun
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Menu dan rute sudah siap. Isi halaman akan dikerjakan pada {sesi}.
          </p>
          <Link
            to={peran.dashboardPath}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Kembali ke dashboard
          </Link>
        </div>
      </div>
    </>
  )
}
