import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, Eye, Lock } from 'lucide-react'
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
  daftarMenungguVerifikasiOpd,
  opsiMenungguVerifikasiOpd,
} from '../../services/opdDokumenService'
import { formatTanggal } from '../../utils/tanggal'

const PER_HALAMAN = 8

export default function MenungguVerifikasi() {
  const { pengguna } = useAuth()
  const navigate = useNavigate()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [status, setStatus] = useState('')
  const [jenis, setJenis] = useState('')
  const [halaman, setHalaman] = useState(1)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data: opsi } = useMuatData(
    () => opsiMenungguVerifikasiOpd({ pengguna }),
    [pengguna?.peran, pengguna?.opd, pengguna?.opdNama],
  )

  const { data: daftar, memuat, galat } = useMuatData(
    () =>
      daftarMenungguVerifikasiOpd({
        pengguna,
        cari: cariAktif,
        status,
        jenis,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
    [pengguna?.peran, pengguna?.opd, pengguna?.opdNama, cariAktif, status, jenis, halaman],
  )

  const adaFilter = Boolean(cariAktif || status || jenis)

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setStatus('')
    setJenis('')
    setHalaman(1)
  }

  const kolom = [
    {
      kunci: 'judul',
      label: 'Judul kajian',
      render: (baris) => (
        <div className="max-w-xs min-w-0">
          <p className="font-semibold text-ink">{baris.judul}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{baris.kode}</p>
        </div>
      ),
    },
    {
      kunci: 'tahun',
      label: 'Tahun',
      render: (baris) => baris.tahun,
    },
    {
      kunci: 'jenisNama',
      label: 'Jenis',
      render: (baris) => (
        <span className="block max-w-36 text-xs leading-snug">{baris.jenisNama}</span>
      ),
    },
    {
      kunci: 'tanggalDiajukan',
      label: 'Tanggal pengajuan',
      nilai: (baris) =>
        new Date(baris.tanggalDiajukan ?? baris.tanggalUnggah).getTime(),
      render: (baris) => formatTanggal(baris.tanggalDiajukan ?? baris.tanggalUnggah),
    },
    {
      kunci: 'statusVerifikasi',
      label: 'Status',
      nilai: (baris) => baris.statusVerifikasi,
      render: (baris) => <StatusBadge status={baris.statusVerifikasi} />,
    },
    {
      kunci: 'verifikator',
      label: 'Verifikator',
      nilai: (baris) => baris.verifikator ?? '',
      render: (baris) =>
        baris.verifikator ?? (
          <span className="text-xs text-ink-muted">Belum ditugaskan</span>
        ),
    },
    {
      kunci: 'lamaMenungguHari',
      label: 'Lama menunggu',
      nilai: (baris) => baris.lamaMenungguHari,
      render: (baris) => (
        <span className="whitespace-nowrap text-xs font-semibold text-ink">
          {baris.lamaMenungguHari} hari
        </span>
      ),
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (baris) => (
        <Button
          varian="halus"
          ukuran="kecil"
          Ikon={Eye}
          onClick={() => navigate(`/opd/dokumen/${baris.id}`)}
          aria-label={`Lihat detail ${baris.judul}`}
        >
          Detail
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Menunggu Verifikasi"
        judul="Dokumen yang sedang menunggu verifikasi"
        keterangan="Dokumen OPD Anda yang sedang dalam antrean pemeriksaan Balitbang. Halaman ini hanya baca: dokumen tidak dapat diubah selama diperiksa."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} dokumen` : 'Memuat…'}
          </span>
        }
      />

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <Lock className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
        <p>
          Hanya dokumen milik OPD Anda yang ditampilkan. Klik baris untuk membuka
          detail dokumen. Dokumen hanya dapat diubah pada status Draft atau Perlu
          Perbaikan.
        </p>
      </div>

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_14rem_13rem] lg:items-end">
        <div>
          <label htmlFor="cari-menunggu-verifikasi-opd" className="sr-only">
            Cari dokumen menunggu verifikasi
          </label>
          <KotakPencarian
            id="cari-menunggu-verifikasi-opd"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul, kode, verifikator, atau kata kunci…"
          />
        </div>
        <PilihFilter
          label="Status"
          nilai={status}
          onUbah={(nilaiBaru) => {
            setStatus(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.status ?? []}
          semua="Semua status antrean"
        />
        <PilihFilter
          label="Jenis"
          nilai={jenis}
          onUbah={(nilaiBaru) => {
            setJenis(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.jenis ?? []}
          semua="Semua jenis"
        />
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Data dokumen gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat dokumen menunggu verifikasi…
        </div>
      ) : daftar?.total === 0 && adaFilter ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Tidak ada dokumen yang cocok"
            keterangan="Ubah kata kunci atau hapus filter untuk melihat dokumen lain."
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
            Ikon={Clock}
            judul="Tidak ada dokumen yang sedang menunggu verifikasi"
            keterangan="Dokumen yang sedang diperiksa Balitbang akan muncul di sini."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} dokumen dalam antrean
            pemeriksaan.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar?.data ?? []}
            kunciBaris="id"
            tampilkanNomor
            mulaiNomor={(daftar.halaman - 1) * PER_HALAMAN}
            pesanKosong="Tidak ada dokumen yang cocok dengan pencarian atau filter."
            onKlikBaris={(baris) => navigate(`/opd/dokumen/${baris.id}`)}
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
