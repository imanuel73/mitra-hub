import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Files,
  MapPin,
  RotateCcw,
  Upload,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import KartuStatistik from '../../components/ui/KartuStatistik'
import StatusBadge from '../../components/ui/StatusBadge'
import { MENU_PER_PERAN } from '../../constants/menu'

const statistik = [
  { label: 'Total Dokumen', nilai: 24, keterangan: 'Seluruh pengajuan', Ikon: Files },
  { label: 'Menunggu Verifikasi', nilai: 3, keterangan: 'Sedang diperiksa', Ikon: Clock, sorotan: true },
  { label: 'Perlu Perbaikan', nilai: 1, keterangan: 'Ada catatan Balitbang', Ikon: RotateCcw },
  { label: 'Terverifikasi', nilai: 17, keterangan: 'Lolos pemeriksaan', Ikon: CheckCircle2 },
]

const langkah = MENU_PER_PERAN.opd
  .flatMap((grup) => grup.item)
  .filter((item) => ['unggah', 'dokumen-saya', 'perbaikan', 'riwayat'].includes(item.id))

export default function DashboardOpd() {
  return (
    <>
      <PageHeader
        label="Dashboard OPD"
        judul="Pengajuan kajian OPD Anda"
        keterangan="Unggah dokumen kajian, pantau status pemeriksaan, dan tindak lanjuti catatan perbaikan."
        aksi={<StatusBadge status="menunggu_verifikasi" />}
      />

      <section aria-label="Ringkasan dokumen OPD" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistik.map((item) => (
          <KartuStatistik key={item.label} {...item} />
        ))}
      </section>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <section className="rounded-card border border-line bg-surface p-5 lg:col-span-3">
          <h2 className="text-sm font-bold text-ink">Langkah pengajuan</h2>
          <ul className="mt-4 divide-y divide-line">
            {langkah.map((item, indeks) => {
              const Ikon = item.ikon
              return (
                <li key={item.id}>
                  <Link to={item.path} className="group flex items-center gap-3 py-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-xs font-bold text-accent">
                      {indeks + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink group-hover:text-accent">
                        {item.label}
                      </span>
                      <span className="block truncate text-xs text-ink-muted">
                        {item.keterangan}
                      </span>
                    </span>
                    <Ikon className="size-4 shrink-0 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                    <ArrowRight
                      className="size-4 shrink-0 text-ink-muted group-hover:text-accent"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
          <Link
            to="/opd/unggah-kajian"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            <Upload className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Unggah kajian baru
          </Link>
        </section>

        <section className="rounded-card border border-line bg-surface p-5 lg:col-span-2">
          <h2 className="text-sm font-bold text-ink">Identitas OPD</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                Nama OPD
              </dt>
              <dd className="mt-0.5 font-semibold text-ink">Belum diisi</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                Penanggung jawab
              </dt>
              <dd className="mt-0.5 font-semibold text-ink">Belum diisi</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                Lokasi
              </dt>
              <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-ink">
                <MapPin className="size-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
                Belum diisi
              </dd>
            </div>
          </dl>
          <p className="mt-4 rounded-xl bg-surface-muted p-3 text-xs leading-relaxed text-ink-muted">
            Profil OPD diisi setelah login dan data OPD tersedia pada sesi berikutnya.
          </p>
        </section>
      </div>
    </>
  )
}
