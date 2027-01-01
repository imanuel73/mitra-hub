import { useEffect, useState } from 'react'
import { History, Lock } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Paginasi from '../../components/ui/Paginasi'
import PesanKosong from '../../components/ui/PesanKosong'
import PilihFilter from '../../components/ui/PilihFilter'
import TabelData from '../../components/ui/TabelData'
import useMuatData from '../../hooks/useMuatData'
import { ambilAksi } from '../../constants/aktivitas'
import { daftarAktivitas, opsiFilterAktivitas } from '../../services/aktivitasService'
import { formatWaktuLengkap } from '../../utils/tanggal'

const PER_HALAMAN = 10

const KELAS_TANGGAL =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

export default function RiwayatAktivitas() {
  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [pengguna, setPengguna] = useState('')
  const [aksi, setAksi] = useState('')
  const [jenisEntitas, setJenisEntitas] = useState('')
  const [dari, setDari] = useState('')
  const [sampai, setSampai] = useState('')
  const [halaman, setHalaman] = useState(1)
  const [versi, setVersi] = useState(0)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data: opsi } = useMuatData(() => opsiFilterAktivitas(), [versi])

  const { data: daftar, memuat, galat } = useMuatData(
    () =>
      daftarAktivitas({
        cari: cariAktif,
        pengguna,
        aksi,
        jenisEntitas,
        dari,
        sampai,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
    [cariAktif, pengguna, aksi, jenisEntitas, dari, sampai, halaman, versi],
  )

  const adaFilter = Boolean(
    cariAktif || pengguna || aksi || jenisEntitas || dari || sampai,
  )

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setPengguna('')
    setAksi('')
    setJenisEntitas('')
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
      kunci: 'aktor',
      label: 'Pengguna',
      render: (baris) => (
        <div className="min-w-36">
          <p className="text-sm font-semibold text-ink">{baris.aktor}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{baris.peranLabel}</p>
        </div>
      ),
    },
    {
      kunci: 'aksi',
      label: 'Tindakan',
      render: (baris) => {
        const info = ambilAksi(baris.aksi)
        return (
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ring-transparent ${info.kelas}`}
          >
            {info.label}
          </span>
        )
      },
    },
    {
      kunci: 'jenisEntitas',
      label: 'Jenis entitas',
      nilai: (baris) => baris.jenisEntitasLabel,
      render: (baris) => (
        <span className="text-xs font-semibold text-ink">{baris.jenisEntitasLabel}</span>
      ),
    },
    {
      kunci: 'keterangan',
      label: 'Deskripsi',
      bisaUrut: false,
      render: (baris) => (
        <div className="max-w-sm min-w-0">
          <p className="text-sm leading-snug text-ink">{baris.keterangan}</p>
          {baris.dokumen && (
            <p className="mt-1 text-xs text-ink-muted">
              {baris.dokumen.kode} · {baris.dokumen.judul}
            </p>
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Riwayat Aktivitas"
        judul="Jejak tindakan pengguna dalam sistem"
        keterangan="Catatan audit bersifat hanya baca. Riwayat tidak dapat diubah atau dihapus dari halaman ini."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} catatan` : 'Memuat…'}
          </span>
        }
      />

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <Lock className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
        <p>
          Semua tindakan penting tercatat otomatis. Halaman ini hanya untuk membaca dan
          menyaring riwayat; tidak ada tombol ubah atau hapus.
        </p>
      </div>

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 xl:items-end">
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="cari-aktivitas" className="sr-only">
            Cari riwayat aktivitas
          </label>
          <KotakPencarian
            id="cari-aktivitas"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari pengguna, deskripsi, dokumen…"
          />
        </div>
        <PilihFilter
          label="Pengguna"
          nilai={pengguna}
          onUbah={(nilaiBaru) => {
            setPengguna(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.pengguna ?? []}
          semua="Semua pengguna"
        />
        <PilihFilter
          label="Tindakan"
          nilai={aksi}
          onUbah={(nilaiBaru) => {
            setAksi(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.aksi ?? []}
          semua="Semua tindakan"
        />
        <PilihFilter
          label="Jenis entitas"
          nilai={jenisEntitas}
          onUbah={(nilaiBaru) => {
            setJenisEntitas(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.jenisEntitas ?? []}
          semua="Semua entitas"
        />
        <div>
          <label
            htmlFor="aktivitas-dari"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted"
          >
            Dari tanggal
          </label>
          <input
            id="aktivitas-dari"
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
            htmlFor="aktivitas-sampai"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted"
          >
            Sampai tanggal
          </label>
          <input
            id="aktivitas-sampai"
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
          Riwayat aktivitas gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat riwayat aktivitas…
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
            judul="Belum ada riwayat aktivitas"
            keterangan="Tindakan pengguna akan tercatat di sini secara otomatis."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} catatan aktivitas.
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
