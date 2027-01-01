import { useEffect, useState } from 'react'
import { ClipboardCheck, Lock } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Paginasi from '../../components/ui/Paginasi'
import PesanKosong from '../../components/ui/PesanKosong'
import PilihFilter from '../../components/ui/PilihFilter'
import TabelData from '../../components/ui/TabelData'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import {
  HASIL_VERIFIKASI,
  OPSI_HASIL_VERIFIKASI,
  daftarRiwayatVerifikasi,
} from '../../services/riwayatService'
import { formatWaktuLengkap } from '../../utils/tanggal'

const PER_HALAMAN = 10

const KELAS_TANGGAL =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

export default function RiwayatVerifikasi() {
  const { pengguna } = useAuth()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [hasil, setHasil] = useState('')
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

  const { data: daftar, memuat, galat } = useMuatData(
    () =>
      daftarRiwayatVerifikasi({
        pengguna,
        cari: cariAktif,
        hasil,
        dari,
        sampai,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
    [pengguna?.peran, pengguna?.nama, pengguna?.email, cariAktif, hasil, dari, sampai, halaman],
  )

  const adaFilter = Boolean(cariAktif || hasil || dari || sampai)

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setHasil('')
    setDari('')
    setSampai('')
    setHalaman(1)
  }

  const kolom = [
    {
      kunci: 'judul',
      label: 'Judul dokumen',
      bisaUrut: false,
      render: (baris) => (
        <div className="max-w-xs min-w-0">
          <p className="font-semibold text-ink">{baris.judul}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{baris.kode}</p>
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
      kunci: 'tanggalPeriksa',
      label: 'Tanggal periksa',
      nilai: (baris) => new Date(baris.tanggalPeriksa).getTime(),
      render: (baris) => (
        <span className="whitespace-nowrap text-xs font-semibold text-ink">
          {formatWaktuLengkap(baris.tanggalPeriksa)}
        </span>
      ),
    },
    {
      kunci: 'hasil',
      label: 'Hasil',
      bisaUrut: false,
      render: (baris) => {
        const kelas =
          baris.hasilKunci === 'direkomendasikan'
            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
            : 'bg-red-500/10 text-red-700 dark:text-red-300'
        return (
          <span
            className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${kelas}`}
          >
            {HASIL_VERIFIKASI[baris.hasilKunci]?.label ?? baris.hasilLabel}
          </span>
        )
      },
    },
    {
      kunci: 'ringkasanCatatan',
      label: 'Ringkasan catatan',
      bisaUrut: false,
      render: (baris) => (
        <p className="max-w-sm min-w-0 text-sm leading-snug text-ink">
          {baris.ringkasanCatatan || '—'}
        </p>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Riwayat Verifikasi"
        judul="Pemeriksaan yang pernah Anda lakukan"
        keterangan="Daftar pemeriksaan atas nama Anda beserta hasil dan ringkasan catatannya. Halaman ini hanya baca."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} pemeriksaan` : 'Memuat…'}
          </span>
        }
      />

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <Lock className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
        <p>
          Hanya pemeriksaan yang Anda lakukan sendiri yang ditampilkan. Tidak ada tombol ubah
          atau hapus di halaman ini.
        </p>
      </div>

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_13rem_11rem_11rem] lg:items-end">
        <div>
          <label htmlFor="cari-riwayat-verifikasi" className="sr-only">
            Cari riwayat verifikasi
          </label>
          <KotakPencarian
            id="cari-riwayat-verifikasi"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul, OPD, atau catatan…"
          />
        </div>
        <PilihFilter
          label="Hasil"
          nilai={hasil}
          onUbah={(nilaiBaru) => {
            setHasil(nilaiBaru)
            setHalaman(1)
          }}
          opsi={OPSI_HASIL_VERIFIKASI}
          semua="Semua hasil"
        />
        <div>
          <label
            htmlFor="verifikasi-dari"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted"
          >
            Dari tanggal
          </label>
          <input
            id="verifikasi-dari"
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
            htmlFor="verifikasi-sampai"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted"
          >
            Sampai tanggal
          </label>
          <input
            id="verifikasi-sampai"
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
          Riwayat verifikasi gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat riwayat verifikasi…
        </div>
      ) : daftar?.total === 0 && adaFilter ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Tidak ada pemeriksaan yang cocok"
            keterangan="Ubah kata kunci, tanggal, atau filter untuk melihat pemeriksaan lain."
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
            Ikon={ClipboardCheck}
            judul="Belum ada riwayat verifikasi"
            keterangan="Pemeriksaan yang Anda selesaikan akan tercatat di sini."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} pemeriksaan.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar?.data ?? []}
            kunciBaris="id"
            tampilkanNomor
            mulaiNomor={(daftar.halaman - 1) * PER_HALAMAN}
            awalUrut={{ kunci: 'tanggalPeriksa', arah: 'turun' }}
            pesanKosong="Tidak ada pemeriksaan yang cocok dengan pencarian atau filter."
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
