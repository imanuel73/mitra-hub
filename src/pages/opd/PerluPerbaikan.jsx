import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, RotateCcw } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Paginasi from '../../components/ui/Paginasi'
import PesanKosong from '../../components/ui/PesanKosong'
import TabelData from '../../components/ui/TabelData'
import VerifikasiBadge from '../../components/ui/VerifikasiBadge'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { ambilSektor } from '../../constants/sektor'
import { ambilJenisDokumen } from '../../constants/jenisDokumen'
import { detailOpd } from '../../services/opdService'
import { daftarDokumen } from '../../services/dokumenService'

const PER_HALAMAN = 8

export default function PerluPerbaikan() {
  const { pengguna } = useAuth()
  const navigate = useNavigate()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [halaman, setHalaman] = useState(1)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data, memuat, galat } = useMuatData(async () => {
    const opd = await detailOpd(pengguna?.opd)
    const kunciOpd = opd?.kunci ?? '__tidak_ada__'
    return daftarDokumen({
      opd: kunciOpd,
      status: 'perlu_perbaikan',
      cari: cariAktif,
      halaman,
      perHalaman: PER_HALAMAN,
    })
  }, [pengguna?.opd, pengguna?.opdNama, cariAktif, halaman])

  const daftar = data

  const kolom = [
    {
      kunci: 'judul',
      label: 'Judul kajian',
      render: (baris) => (
        <div className="max-w-xs min-w-0">
          <p className="font-semibold text-ink">{baris.judul}</p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {baris.kode} · {baris.tahun} · {ambilJenisDokumen(baris.jenis)?.nama ?? '—'}
          </p>
        </div>
      ),
    },
    {
      kunci: 'sektor',
      label: 'Sektor',
      nilai: (baris) => ambilSektor(baris.sektor)?.nama ?? '',
      render: (baris) => ambilSektor(baris.sektor)?.nama ?? '—',
    },
    {
      kunci: 'statusVerifikasi',
      label: 'Status',
      render: (baris) => <VerifikasiBadge status={baris.statusVerifikasi} />,
    },
    {
      kunci: 'verifikator',
      label: 'Verifikator',
      render: (baris) =>
        baris.verifikator ?? <span className="text-xs text-ink-muted">Belum ditugaskan</span>,
    },
    {
      kunci: 'catatanVerifikasi',
      label: 'Catatan perbaikan',
      bisaUrut: false,
      render: (baris) => (
        <p className="max-w-xs text-xs leading-relaxed text-ink">
          {baris.catatanVerifikasi || '—'}
        </p>
      ),
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (baris) => (
        <span className="inline-flex justify-end gap-1">
          <Button
            varian="halus"
            ukuran="kecil"
            Ikon={Eye}
            onClick={() => navigate(`/opd/perlu-perbaikan/${baris.id}`)}
            aria-label={`Lihat catatan perbaikan ${baris.judul}`}
          >
            Detail
          </Button>
          <Button
            varian="kedua"
            ukuran="kecil"
            Ikon={RotateCcw}
            onClick={() => navigate(`/opd/perlu-perbaikan/${baris.id}`)}
            aria-label={`Perbaiki ${baris.judul}`}
          >
            Perbaiki
          </Button>
        </span>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Perlu Perbaikan"
        judul="Dokumen dengan catatan perbaikan"
        keterangan="Baca catatan verifikator, perbaiki metadata atau unggah ulang berkas, lalu ajukan kembali untuk diperiksa."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} dokumen` : 'Memuat…'}
          </span>
        }
      />

      <div className="mb-3 max-w-md">
        <label htmlFor="cari-perlu-perbaikan" className="sr-only">
          Cari dokumen perlu perbaikan
        </label>
        <KotakPencarian
          id="cari-perlu-perbaikan"
          nilai={cari}
          onUbah={setCari}
          placeholder="Cari judul atau kata kunci…"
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
          Memuat dokumen…
        </div>
      ) : daftar?.total === 0 && cariAktif ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Tidak ada dokumen yang cocok"
            keterangan="Ubah kata kunci pencarian untuk melihat dokumen lain."
            aksi={
              <Button
                varian="kedua"
                onClick={() => {
                  setCari('')
                  setCariAktif('')
                  setHalaman(1)
                }}
              >
                Hapus pencarian
              </Button>
            }
          />
        </div>
      ) : daftar?.total === 0 ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            Ikon={RotateCcw}
            judul="Tidak ada dokumen yang perlu diperbaiki"
            keterangan="Dokumen yang dikembalikan verifikator dengan catatan perbaikan akan muncul di sini."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} dokumen perlu perbaikan.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar?.data ?? []}
            tampilkanNomor
            mulaiNomor={(daftar.halaman - 1) * PER_HALAMAN}
            pesanKosong="Tidak ada dokumen yang cocok dengan pencarian."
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
