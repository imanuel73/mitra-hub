import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  Files,
  History,
  ShieldCheck,
  Users,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import KartuStatistik from '../../components/ui/KartuStatistik'
import useMuatData from '../../hooks/useMuatData'
import { MENU_PER_PERAN } from '../../constants/menu'
import { jumlahAktivitasHariIni } from '../../services/aktivitasService'
import { statistikDokumen } from '../../services/dokumenService'
import { daftarOpd } from '../../services/opdService'
import { statistikPengguna } from '../../services/penggunaService'

const pintasan = MENU_PER_PERAN.super_admin
  .flatMap((grup) => grup.item)
  .filter((item) => item.id !== 'dashboard')

export default function DashboardSuperAdmin() {
  const { data, memuat } = useMuatData(async () => {
    const [pengguna, opd, dokumen, aktivitasHariIni] = await Promise.all([
      statistikPengguna(),
      daftarOpd({ aktif: true }),
      statistikDokumen(),
      jumlahAktivitasHariIni(),
    ])
    return { pengguna, opd, dokumen, aktivitasHariIni }
  }, [])

  const kartu = [
    {
      label: 'Pengguna Aktif',
      nilai: data?.pengguna.aktif ?? '—',
      keterangan: `Dari ${data?.pengguna.total ?? '—'} akun contoh`,
      Ikon: Users,
      sorotan: true,
    },
    {
      label: 'OPD Terdaftar',
      nilai: data?.opd.length ?? '—',
      keterangan: 'Organisasi perangkat daerah',
      Ikon: Building2,
    },
    {
      label: 'Dokumen Terpublikasi',
      nilai: data?.dokumen.dipublikasikan ?? '—',
      keterangan: 'Tersedia di repository',
      Ikon: Files,
    },
    {
      label: 'Aktivitas Hari Ini',
      nilai: data?.aktivitasHariIni ?? '—',
      keterangan: 'Tercatat pada audit trail',
      Ikon: History,
    },
  ]

  return (
    <>
      <PageHeader
        label="Dashboard"
        judul="Administrasi sistem MITRA HUB"
        keterangan="Kelola pengguna, data OPD, kategori, dan konfigurasi publikasi."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            Pratinjau data contoh
          </span>
        }
      />

      <section
        aria-label="Ringkasan sistem"
        aria-busy={memuat}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kartu.map((item) => (
          <KartuStatistik key={item.label} {...item} />
        ))}
      </section>

      <section className="mt-6 rounded-card border border-line bg-surface p-5">
        <h2 className="text-sm font-bold text-ink">Pengaturan sistem</h2>
        <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {pintasan.map((item) => {
            const Ikon = item.ikon
            return (
              <li key={item.id}>
                <Link
                  to={item.path}
                  className="group flex items-center gap-3 rounded-xl border border-line px-3 py-3 transition-colors hover:border-accent/40 hover:bg-surface-muted"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                    <Ikon className="size-4" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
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
        <p className="mt-4 flex items-center gap-2 text-[11px] text-ink-muted">
          <ShieldCheck className="size-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
          Hanya Super Admin yang dapat mengubah hak akses pengguna.
        </p>
      </section>
    </>
  )
}
