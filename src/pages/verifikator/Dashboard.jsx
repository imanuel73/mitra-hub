import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ClipboardCheck,
  Clock,
  FileWarning,
  History,
  ShieldCheck,
  Timer,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import KartuStatistik from '../../components/ui/KartuStatistik'
import useMuatData from '../../hooks/useMuatData'
import { MENU_PER_PERAN, PERAN } from '../../constants/menu'
import { statistikDokumen } from '../../services/dokumenService'

const tugas = MENU_PER_PERAN.verifikator
  .flatMap((grup) => grup.item)
  .filter((item) => item.id !== 'dashboard')

export default function DashboardVerifikator() {
  const { data: statistik, memuat } = useMuatData(() => statistikDokumen(), [])

  const kartu = [
    {
      label: 'Tugas Baru',
      nilai: statistik?.menungguVerifikasi ?? '—',
      keterangan: 'Belum diperiksa',
      Ikon: ClipboardCheck,
      sorotan: true,
    },
    {
      label: 'Dalam Pemeriksaan',
      nilai: statistik?.dalamPemeriksaan ?? '—',
      keterangan: 'Sedang dikerjakan',
      Ikon: Timer,
    },
    {
      label: 'Perlu Perbaikan',
      nilai: statistik?.perluPerbaikan ?? '—',
      keterangan: 'Catatan sudah dikirim',
      Ikon: FileWarning,
    },
    {
      label: 'Menunggu Persetujuan',
      nilai: statistik?.menungguPersetujuan ?? '—',
      keterangan: 'Rekomendasi sudah dikirim',
      Ikon: ShieldCheck,
    },
  ]

  return (
    <>
      <PageHeader
        label="Dashboard"
        judul="Pemeriksaan dokumen OPD"
        keterangan="Periksa kelengkapan metadata dan file, lalu beri rekomendasi atau catatan perbaikan."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            Pratinjau data contoh
          </span>
        }
      />

      <section
        aria-label="Ringkasan tugas"
        aria-busy={memuat}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kartu.map((item) => (
          <KartuStatistik key={item.label} {...item} />
        ))}
      </section>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <section className="rounded-card border border-line bg-surface p-5 lg:col-span-3">
          <h2 className="text-sm font-bold text-ink">Pekerjaan saya</h2>
          <ul className="mt-4 divide-y divide-line">
            {tugas.map((item) => {
              const Ikon = item.ikon
              return (
                <li key={item.id}>
                  <Link
                    to={item.path}
                    className="group flex items-center gap-3 py-3"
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
                      className="size-4 shrink-0 text-ink-muted group-hover:text-accent"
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
          <h2 className="text-sm font-bold text-ink">Catatan penting</h2>
          <ul className="mt-4 space-y-3 text-xs leading-relaxed text-ink-muted">
            <li className="rounded-xl bg-surface-muted p-3">
              Verifikator tidak mengubah substansi penelitian milik OPD.
            </li>
            <li className="rounded-xl bg-surface-muted p-3">
              Checklist wajib harus lengkap sebelum rekomendasi kelulusan.
            </li>
            <li className="rounded-xl bg-surface-muted p-3">
              Setiap tindakan tercatat pada riwayat aktivitas.
            </li>
          </ul>
          <p className="mt-4 flex items-center gap-2 text-[11px] text-ink-muted">
            <History className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            Peran: {PERAN.verifikator.label}
          </p>
          <p className="mt-2 flex items-center gap-2 text-[11px] text-ink-muted">
            <Clock className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            Angka diambil dari data contoh melalui lapisan service.
          </p>
        </section>
      </div>
    </>
  )
}
