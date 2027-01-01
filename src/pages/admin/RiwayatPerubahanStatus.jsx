import { useEffect, useState } from 'react'
import { History, Lock } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Paginasi from '../../components/ui/Paginasi'
import PesanKosong from '../../components/ui/PesanKosong'
import PilihFilter from '../../components/ui/PilihFilter'
import StatusBadge from '../../components/ui/StatusBadge'
import TabelData from '../../components/ui/TabelData'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import {
  daftarRiwayatPerubahanStatus,
  opsiRiwayatPerubahanStatus,
} from '../../services/riwayatService'
import { formatWaktuLengkap } from '../../utils/tanggal'

const PER_HALAMAN = 10

const KELAS_TANGGAL =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

export default function RiwayatPerubahanStatus() {
  const { pengguna } = useAuth()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [opd, setOpd] = useState('')
  const [status, setStatus] = useState('')
  const [pelaku, setPelaku] = useState('')
  const [dari, setDari] = useState('')
  const [sampai, setSampai] = useState('')
  const [halaman, setHalaman] = useState(1)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data: opsi } = useMuatData(
    () => opsiRiwayatPerubahanStatus({ pengguna }),
    [pengguna?.peran],
  )

  const { data: daftar, memuat, galat } = useMuatData(
    () =>
      daftarRiwayatPerubahanStatus({
        pengguna,
        cari: cariAktif,
        opd,
        status,
        pelaku,
        dari,
        sampai,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
    [pengguna?.peran, cariAktif, opd, status, pelaku, dari, sampai, halaman],
  )

  const adaFilter = Boolean(cariAktif || opd || status || pelaku || dari || sampai)

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setOpd('')
    setStatus('')
    setPelaku('')
    setDari('')
    setSampai('')
    setHalaman(1)
  }

  const kolom = [
    {
      kunci: 'waktu',
      label: 'Waktu',
      nilai: (baris) => new Date(baris.waktu).getTime(),
      render: (baris) => (
        <span className="whitespace-nowrap text-xs font-semibold text-ink">
          {formatWaktuLengkap(baris.waktu)}
        </span>
      ),
    },
    {
      kunci: 'judul',
      label: 'Judul dokumen',
      bisaUrut: false,
      render: (baris) => (
        <div className="max-w-xs min-w-0">
          <p className="font-semibold text-ink">{baris.judul}</p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {baris.kode} · {baris.tahun}
          </p>
        </div>
      ),
    },
    {
      kunci: 'opdNama',
      label: 'OPD',
      bisaUrut: false,
      render: (baris) => <span className="text-sm text-ink">{baris.opdNama}</span>,
    },
    {
      kunci: 'statusLama',
      label: 'Status lama',
      bisaUrut: false,
      render: (baris) =>
        baris.statusLama ? (
          <StatusBadge status={baris.statusLama} />
        ) : (
          <span className="text-xs text-ink-muted">—</span>
        ),
    },
    {
      kunci: 'statusBaru',
      label: 'Status baru',
      bisaUrut: false,
      render: (baris) =>
        baris.statusBaru ? (
          <StatusBadge status={baris.statusBaru} />
        ) : (
          <span className="text-xs text-ink-muted">—</span>
        ),
    },
    {
      kunci: 'pelaku',
      label: 'Pelaku',
      bisaUrut: false,
      render: (baris) => (
        <div className="min-w-32">
          <p className="text-sm font-semibold text-ink">{baris.aktor}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{baris.peranLabel}</p>
        </div>
      ),
    },
    {
      kunci: 'keterangan',
      label: 'Catatan',
      bisaUrut: false,
      render: (baris) => (
        <p className="max-w-xs min-w-0 text-sm leading-snug text-ink">
          {baris.keterangan || '—'}
        </p>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Riwayat Perubahan Status"
        judul="Riwayat perubahan status seluruh dokumen"
        keterangan="Catatan setiap perubahan status dokumen dari seluruh OPD. Halaman ini hanya baca dan terpisah dari Riwayat Aktivitas."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} catatan` : 'Memuat…'}
          </span>
        }
      />

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <Lock className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
        <p>
          Setiap perubahan status tercatat otomatis. Halaman ini hanya untuk membaca dan
          menyaring riwayat; tidak ada tombol ubah atau hapus.
        </p>
      </div>

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 xl:items-end">
        <div className="sm:col-span-2 xl:col-span-1">
          <label htmlFor="cari-riwayat-status" className="sr-only">
            Cari riwayat perubahan status
          </label>
          <KotakPencarian
            id="cari-riwayat-status"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul, OPD, pelaku, catatan…"
          />
        </div>
        <PilihFilter
          label="OPD"
          nilai={opd}
          onUbah={(nilaiBaru) => {
            setOpd(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.opd ?? []}
          semua="Semua OPD"
        />
        <PilihFilter
          label="Status baru"
          nilai={status}
          onUbah={(nilaiBaru) => {
            setStatus(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.status ?? []}
          semua="Semua status"
        />
        <PilihFilter
          label="Pelaku"
          nilai={pelaku}
          onUbah={(nilaiBaru) => {
            setPelaku(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.pelaku ?? []}
          semua="Semua pelaku"
        />
        <div>
          <label
            htmlFor="riwayat-status-dari"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted"
          >
            Dari tanggal
          </label>
          <input
            id="riwayat-status-dari"
            type="date"
            value={dari}
            max={sampai || undefined}
            onChange={(event) => {
              setDari(event.target.value)
              setHalaman(1)
            }}
            className={KELAS_TANGGAL}
          />
        </div>
        <div>
          <label
            htmlFor="riwayat-status-sampai"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted"
          >
            Sampai tanggal
          </label>
          <input
            id="riwayat-status-sampai"
            type="date"
            value={sampai}
            min={dari || undefined}
            onChange={(event) => {
              setSampai(event.target.value)
              setHalaman(1)
            }}
            className={KELAS_TANGGAL}
          />
        </div>
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Riwayat perubahan status gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat riwayat perubahan status…
        </div>
      ) : daftar?.total === 0 && adaFilter ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Tidak ada catatan yang cocok"
            keterangan="Ubah kata kunci, tanggal, atau filter untuk melihat catatan lain."
            aksi={
              <Button varian="kedua" onClick={hapusFilter}>
                Hapus filter
              </Button>
            }
          />
        </div>
      ) : daftar?.total === 0 ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            Ikon={History}
            judul="Belum ada riwayat perubahan status"
            keterangan="Perubahan status dokumen akan tercatat di sini secara otomatis."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} catatan perubahan status.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar?.data ?? []}
            kunciBaris="id"
            tampilkanNomor
            mulaiNomor={(daftar.halaman - 1) * PER_HALAMAN}
            awalUrut={{ kunci: 'waktu', arah: 'turun' }}
            pesanKosong="Tidak ada catatan yang cocok dengan pencarian atau filter."
          />
          <Paginasi
            halaman={daftar?.halaman ?? 1}
            totalHalaman={daftar?.totalHalaman ?? 1}
            onGanti={setHalaman}
          />
        </>
      )}
    </>
  )
}
