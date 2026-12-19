import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardCheck, Eye } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Paginasi from '../../components/ui/Paginasi'
import PesanKosong from '../../components/ui/PesanKosong'
import PilihFilter from '../../components/ui/PilihFilter'
import TabelData from '../../components/ui/TabelData'
import VerifikasiBadge from '../../components/ui/VerifikasiBadge'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { ambilJenisDokumen } from '../../constants/jenisDokumen'
import { STATUS_VERIFIKASI, ambilStatus } from '../../constants/statusDokumen'
import { daftarDokumen } from '../../services/dokumenService'
import { formatTanggal } from '../../utils/tanggal'

const PER_HALAMAN = 8

const OPSI_STATUS = STATUS_VERIFIKASI.map((kunci) => ({
  kunci,
  label: ambilStatus(kunci)?.label ?? kunci,
}))

export default function TugasSaya() {
  const { pengguna } = useAuth()
  const navigate = useNavigate()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [status, setStatus] = useState('')
  const [halaman, setHalaman] = useState(1)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const idVerifikator = pengguna?.email ?? pengguna?.nama ?? '__tidak_ada__'

  const { data, memuat, galat } = useMuatData(async () => {
    return daftarDokumen({
      verifikator: idVerifikator,
      cari: cariAktif,
      status,
      halaman,
      perHalaman: PER_HALAMAN,
    })
  }, [idVerifikator, cariAktif, status, halaman])

  const daftar = data
  const adaFilter = Boolean(cariAktif || status)

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setStatus('')
    setHalaman(1)
  }

  const kolom = [
    {
      kunci: 'judul',
      label: 'Judul kajian',
      render: (baris) => (
        <div className="max-w-xs min-w-0">
          <p className="font-semibold text-ink">{baris.judul}</p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {baris.kode} · {baris.opdNama}
          </p>
        </div>
      ),
    },
    {
      kunci: 'jenis',
      label: 'Jenis',
      nilai: (baris) => ambilJenisDokumen(baris.jenis)?.nama ?? '',
      render: (baris) => ambilJenisDokumen(baris.jenis)?.nama ?? '—',
    },
    {
      kunci: 'tahun',
      label: 'Tahun',
      render: (baris) => baris.tahun,
    },
    {
      kunci: 'tanggalUnggah',
      label: 'Diajukan',
      nilai: (baris) => new Date(baris.tanggalDiajukan ?? baris.tanggalUnggah).getTime(),
      render: (baris) => formatTanggal(baris.tanggalDiajukan ?? baris.tanggalUnggah),
    },
    {
      kunci: 'statusVerifikasi',
      label: 'Status',
      render: (baris) => <VerifikasiBadge status={baris.statusVerifikasi} />,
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
          onClick={() => navigate(`/verifikator/dokumen/${baris.id}`)}
          aria-label={`Periksa ${baris.judul}`}
        >
          Detail
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Tugas Saya"
        judul="Dokumen yang ditugaskan kepada Anda"
        keterangan="Dokumen di sini dipilih Admin Balitbang untuk Anda periksa. Mulai pemeriksaan, isi checklist, lalu beri rekomendasi atau catatan perbaikan."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} dokumen` : 'Memuat…'}
          </span>
        }
      />

      <div className="mb-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end">
        <div>
          <label htmlFor="cari-tugas-saya" className="sr-only">
            Cari dokumen tugas
          </label>
          <KotakPencarian
            id="cari-tugas-saya"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul atau kata kunci…"
          />
        </div>
        <PilihFilter
          label="Status"
          nilai={status}
          onUbah={(nilaiBaru) => {
            setStatus(nilaiBaru)
            setHalaman(1)
          }}
          opsi={OPSI_STATUS}
        />
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Data tugas gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat tugas…
        </div>
      ) : daftar?.total === 0 && adaFilter ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Tidak ada dokumen yang cocok"
            keterangan="Ubah kata kunci atau hapus filter untuk melihat tugas lain."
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
            judul="Belum ada tugas pemeriksaan"
            keterangan="Admin Balitbang belum menugaskan dokumen kepada Anda. Dokumen yang ditugaskan akan muncul di sini."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} dokumen tugas.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar?.data ?? []}
            tampilkanNomor
            mulaiNomor={(daftar.halaman - 1) * PER_HALAMAN}
            pesanKosong="Tidak ada dokumen yang cocok dengan pencarian atau filter."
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
