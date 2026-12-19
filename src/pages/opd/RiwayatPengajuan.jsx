import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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
  daftarRiwayatPengajuan,
  opsiRiwayatPengajuan,
} from '../../services/riwayatService'
import { formatWaktuLengkap } from '../../utils/tanggal'

const PER_HALAMAN = 10

export default function RiwayatPengajuan() {
  const { pengguna } = useAuth()
  const navigate = useNavigate()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [status, setStatus] = useState('')
  const [tahun, setTahun] = useState('')
  const [halaman, setHalaman] = useState(1)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data: opsi } = useMuatData(
    () => opsiRiwayatPengajuan({ pengguna }),
    [pengguna?.peran, pengguna?.opd, pengguna?.opdNama, pengguna?.nama],
  )

  const { data: daftar, memuat, galat } = useMuatData(
    () =>
      daftarRiwayatPengajuan({
        pengguna,
        cari: cariAktif,
        status,
        tahun,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
    [pengguna?.peran, pengguna?.opd, pengguna?.opdNama, pengguna?.nama, cariAktif, status, tahun, halaman],
  )

  const adaFilter = Boolean(cariAktif || status || tahun)

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setStatus('')
    setTahun('')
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
          <Link
            to={`/opd/dokumen/${baris.dokumenId}`}
            className="font-semibold text-ink underline-offset-2 hover:text-accent hover:underline"
          >
            {baris.judul}
          </Link>
          <p className="mt-0.5 text-xs text-ink-muted">
            {baris.kode} · {baris.tahun}
          </p>
        </div>
      ),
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
        label="Riwayat Pengajuan"
        judul="Perjalanan status pengajuan OPD Anda"
        keterangan="Catatan perubahan status dokumen milik OPD Anda. Halaman ini hanya baca: tidak ada tombol ubah atau hapus."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} catatan` : 'Memuat…'}
          </span>
        }
      />

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <Lock className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
        <p>
          Hanya riwayat dokumen OPD Anda yang ditampilkan. Catatan perbaikan untuk OPD
          terlihat di sini; catatan internal Balitbang tidak ditampilkan. Klik baris untuk
          membuka detail dokumen.
        </p>
      </div>

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_13rem_10rem] lg:items-end">
        <div>
          <label htmlFor="cari-riwayat-pengajuan" className="sr-only">
            Cari riwayat pengajuan
          </label>
          <KotakPencarian
            id="cari-riwayat-pengajuan"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul dokumen, status, atau catatan…"
          />
        </div>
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
          label="Tahun"
          nilai={tahun}
          onUbah={(nilaiBaru) => {
            setTahun(nilaiBaru)
            setHalaman(1)
          }}
          opsi={(opsi?.tahun ?? []).map((nilaiTahun) => ({
            nilai: String(nilaiTahun),
            label: String(nilaiTahun),
          }))}
          semua="Semua tahun"
        />
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Riwayat pengajuan gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat riwayat pengajuan…
        </div>
      ) : daftar?.total === 0 && adaFilter ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Tidak ada catatan yang cocok"
            keterangan="Ubah kata kunci atau hapus filter untuk melihat catatan lain."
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
            judul="Belum ada riwayat pengajuan"
            keterangan="Perubahan status dokumen OPD Anda akan tercatat di sini."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} catatan pengajuan.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar?.data ?? []}
            kunciBaris="id"
            tampilkanNomor
            mulaiNomor={(daftar.halaman - 1) * PER_HALAMAN}
            awalUrut={{ kunci: 'waktu', arah: 'turun' }}
            pesanKosong="Tidak ada catatan yang cocok dengan pencarian atau filter."
            onKlikBaris={(baris) => navigate(`/opd/dokumen/${baris.dokumenId}`)}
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
