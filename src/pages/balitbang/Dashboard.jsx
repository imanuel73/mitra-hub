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
import useMuatData from '../../hooks/useMuatData'
import { MENU_PER_PERAN, PERAN } from '../../constants/menu'
import { ambilAksi } from '../../constants/aktivitas'
import { aktivitasTerbaru } from '../../services/aktivitasService'
import { statistikDokumen } from '../../services/dokumenService'
import { formatWaktuRelatif } from '../../utils/tanggal'

const peran = PERAN.admin_balitbang

const antrean = MENU_PER_PERAN.admin_balitbang
  .flatMap((grup) => grup.item)
  .filter((item) => item.id !== 'dashboard' && item.id !== 'pengaturan')
  .slice(0, 6)

export default function DashboardBalitbang() {
  const { data: statistik, memuat } = useMuatData(() => statistikDokumen(), [])
  const { data: aktivitas, memuat: memuatAktivitas } = useMuatData(
    () => aktivitasTerbaru({ batas: 4 }),
    [],
  )

  const kartu = [
    {
      label: 'Total Dokumen Masuk',
      nilai: statistik?.total ?? '—',
      keterangan: 'Seluruh periode',
      Ikon: Inbox,
    },
    {
      label: 'Menunggu Verifikasi',
      nilai: statistik?.menungguVerifikasi ?? '—',
      keterangan: 'Perlu diperiksa',
      Ikon: ClipboardCheck,
      sorotan: true,
    },
    {
      label: 'Perlu Perbaikan',
      nilai: statistik?.perluPerbaikan ?? '—',
      keterangan: 'Dikembalikan ke OPD',
      Ikon: FileWarning,
    },
    {
      label: 'Menunggu Persetujuan',
      nilai: statistik?.menungguPersetujuan ?? '—',
      keterangan: 'Siap diputuskan',
      Ikon: Clock,
    },
  ]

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

      <section
        aria-label="Ringkasan dokumen"
        aria-busy={memuat}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kartu.map((item) => (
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
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-ink">Aktivitas verifikasi terbaru</h2>
            <History
              className="size-4 text-ink-muted"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>

          {memuatAktivitas ? (
            <p role="status" className="mt-4 text-xs text-ink-muted">
              Memuat aktivitas…
            </p>
          ) : aktivitas?.length ? (
            <ul aria-label="Aktivitas terbaru" className="mt-2 divide-y divide-line">
              {aktivitas.map((item) => {
                const aksi = ambilAksi(item.aksi)
                return (
                  <li key={item.id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${aksi.kelas}`}
                      >
                        {aksi.label}
                      </span>
                      <span className="shrink-0 text-[11px] text-ink-muted">
                        {formatWaktuRelatif(item.waktu)}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs font-semibold leading-snug text-ink">
                      {item.dokumen?.judul ?? 'Dokumen tidak ditemukan'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">{item.aktor}</p>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-line px-4 py-8 text-center text-xs text-ink-muted">
              Belum ada aktivitas.
            </p>
          )}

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
