import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileWarning,
  History,
  Inbox,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import KartuStatistik from '../../components/ui/KartuStatistik'
import StatusBadge from '../../components/ui/StatusBadge'
import { MENU_PER_PERAN, PERAN } from '../../constants/menu'

const peran = PERAN.admin_balitbang

// Angka contoh sementara. Data asli memakai lapisan service pada SESI 4.
const statistik = [
  { label: 'Total Dokumen Masuk', nilai: 148, keterangan: 'Seluruh periode', Ikon: Inbox },
  { label: 'Menunggu Verifikasi', nilai: 12, keterangan: 'Perlu diperiksa', Ikon: ClipboardCheck, sorotan: true },
  { label: 'Perlu Perbaikan', nilai: 5, keterangan: 'Dikembalikan ke OPD', Ikon: FileWarning },
  { label: 'Menunggu Persetujuan', nilai: 4, keterangan: 'Siap diputuskan', Ikon: Clock },
]

const antrean = MENU_PER_PERAN.admin_balitbang
  .flatMap((grup) => grup.item)
  .filter((item) => item.id !== 'dashboard' && item.id !== 'pengaturan')
  .slice(0, 6)

export default function DashboardBalitbang() {
  return (
    <>
      <PageHeader
        label="Dashboard"
        judul="Ruang kerja kurator dan verifikator"
        keterangan="Pantau dokumen masuk, antrean pemeriksaan, dan persiapan publikasi kajian OPD."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            Pratinjau data contoh
          </span>
        }
      />

      <section aria-label="Ringkasan dokumen" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistik.map((item) => (
          <KartuStatistik key={item.label} {...item} />
        ))}
      </section>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <section className="rounded-card border border-line bg-surface p-5 lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-ink">Antrean pekerjaan</h2>
            <span className="text-xs text-ink-muted">Navigasi cepat</span>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {antrean.map((item) => {
              const Ikon = item.ikon
              return (
                <li key={item.id}>
                  <Link
                    to={item.path}
                    className="group flex items-center gap-3 py-3 transition-colors hover:text-accent"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                      <Ikon className="size-4" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink group-hover:text-accent">
                        {item.label}
                      </span>
                      <span className="block truncate text-xs text-ink-muted">
                        {item.keterangan}
                      </span>
                    </span>
                    <ArrowRight
                      className="size-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="rounded-card border border-line bg-surface p-5 lg:col-span-2">
          <h2 className="text-sm font-bold text-ink">Aktivitas verifikasi terbaru</h2>
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-line px-4 py-10 text-center">
            <History className="size-7 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-ink">Belum ada aktivitas</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Jejak verifikasi akan tampil setelah data contoh tersambung.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <StatusBadge status="dalam_pemeriksaan" />
            <StatusBadge status="terverifikasi" />
            <StatusBadge status="dipublikasikan" />
          </div>
        </section>
      </div>

      <p className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
        <CheckCircle2 className="size-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
        {peran.label} — akses pengelolaan dokumen, kurasi, dan persetujuan publikasi.
      </p>
    </>
  )
}
