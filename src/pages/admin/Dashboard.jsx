import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  Files,
  History,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KartuStatistik from '../../components/ui/KartuStatistik'
import Modal from '../../components/ui/Modal'
import useMuatData from '../../hooks/useMuatData'
import { MENU_PER_PERAN } from '../../constants/menu'
import { jumlahAktivitasHariIni } from '../../services/aktivitasService'
import { statistikDokumen } from '../../services/dokumenService'
import { daftarOpd } from '../../services/opdService'
import { statistikPengguna } from '../../services/penggunaService'
import { aturUlangDataContoh } from '../../services/penyimpananContoh'

const pintasan = MENU_PER_PERAN.super_admin
  .flatMap((grup) => grup.item)
  .filter((item) => item.id !== 'dashboard')

export default function DashboardSuperAdmin() {
  const [versi, setVersi] = useState(0)
  const [modalReset, setModalReset] = useState(false)
  const [notifikasi, setNotifikasi] = useState('')

  const { data, memuat } = useMuatData(async () => {
    const [pengguna, opd, dokumen, aktivitasHariIni] = await Promise.all([
      statistikPengguna(),
      daftarOpd({ aktif: true }),
      statistikDokumen(),
      jumlahAktivitasHariIni(),
    ])
    return { pengguna, opd, dokumen, aktivitasHariIni }
  }, [versi])

  const konfirmasiReset = () => {
    aturUlangDataContoh()
    setModalReset(false)
    setNotifikasi('Data contoh sudah dikembalikan ke kondisi awal.')
    setVersi((nilai) => nilai + 1)
  }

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

      {notifikasi && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
        >
          <span className="flex-1">{notifikasi}</span>
          <button
            type="button"
            onClick={() => setNotifikasi('')}
            className="font-bold underline underline-offset-2"
          >
            Tutup
          </button>
        </div>
      )}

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

      {/* Hanya untuk pengembangan/demo. Data contoh disimpan di localStorage
          peramban dan akan diganti database backend. Jangan simpan kata sandi
          atau data sensitif di localStorage. */}
      <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-dashed border-line bg-surface-muted/40 p-5">
        <div>
          <h2 className="text-sm font-bold text-ink">Data contoh pengembangan</h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-muted">
            Data contoh tersimpan di peramban ini agar perubahan tetap ada setelah
            dimuat ulang. Hanya untuk pengembangan; akan diganti database backend.
          </p>
        </div>
        <Button
          varian="kedua"
          ukuran="kecil"
          Ikon={RotateCcw}
          onClick={() => setModalReset(true)}
        >
          Atur Ulang Data Contoh
        </Button>
      </section>

      <Modal
        terbuka={modalReset}
        onTutup={() => setModalReset(false)}
        judul="Atur ulang data contoh?"
        keterangan="Semua perubahan dokumen, checklist, riwayat, catatan perbaikan, dan aktivitas di peramban ini akan dihapus. Data kembali ke kondisi awal (seed)."
        aksi={
          <>
            <Button varian="kedua" onClick={() => setModalReset(false)}>
              Batal
            </Button>
            <Button Ikon={RotateCcw} onClick={konfirmasiReset}>
              Ya, atur ulang
            </Button>
          </>
        }
      >
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
          Tindakan ini tidak dapat dibatalkan. Akun dan sesi login Anda tidak
          terhapus.
        </p>
      </Modal>
    </>
  )
}
