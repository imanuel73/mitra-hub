import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, Eye } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import AksiBerkas from '../../components/ui/AksiBerkas'
import Button from '../../components/ui/Button'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Paginasi from '../../components/ui/Paginasi'
import PesanKosong from '../../components/ui/PesanKosong'
import PilihFilter from '../../components/ui/PilihFilter'
import PublikasiBadge from '../../components/ui/PublikasiBadge'
import TabelData from '../../components/ui/TabelData'
import VerifikasiBadge from '../../components/ui/VerifikasiBadge'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { SEKTOR, ambilSektor } from '../../constants/sektor'
import { STATUS_PUBLIKASI, ambilStatus } from '../../constants/statusDokumen'
import { daftarDokumen, daftarTahunDokumen } from '../../services/dokumenService'
import { daftarOpd } from '../../services/opdService'
import { formatTanggal } from '../../utils/tanggal'

const PER_HALAMAN = 8

const OPSI_PUBLIKASI = STATUS_PUBLIKASI.filter((kunci) =>
  ['belum_dipublikasikan', 'dipublikasikan'].includes(kunci),
).map((kunci) => ({
  kunci,
  label: ambilStatus(kunci)?.label ?? kunci,
}))

export default function DokumenTerverifikasi() {
  const navigate = useNavigate()
  const { pengguna } = useAuth()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [opd, setOpd] = useState('')
  const [sektor, setSektor] = useState('')
  const [publikasi, setPublikasi] = useState('')
  const [tahunFilter, setTahunFilter] = useState('')
  const [halaman, setHalaman] = useState(1)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data, memuat, galat } = useMuatData(async () => {
    const [daftar, daftarTahun, daftarOpdSemua] = await Promise.all([
      daftarDokumen({
        cari: cariAktif,
        opd,
        sektor,
        tahun: tahunFilter,
        status: 'terverifikasi',
        statusPublikasi: publikasi,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
      daftarTahunDokumen(),
      daftarOpd({ aktif: true }),
    ])
    return { daftar, daftarTahun, daftarOpdSemua }
  }, [cariAktif, opd, sektor, publikasi, tahunFilter, halaman])

  const daftar = data?.daftar
  const adaFilter = Boolean(cariAktif || opd || sektor || publikasi || tahunFilter)

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setOpd('')
    setSektor('')
    setPublikasi('')
    setTahunFilter('')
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
      kunci: 'opd',
      label: 'OPD',
      nilai: (baris) => baris.opdNama,
      render: (baris) => (
        <span className="block max-w-44 text-xs leading-snug">{baris.opdNama}</span>
      ),
    },
    {
      kunci: 'sektor',
      label: 'Sektor',
      nilai: (baris) => ambilSektor(baris.sektor)?.nama ?? '',
      render: (baris) => ambilSektor(baris.sektor)?.nama ?? '—',
    },
    {
      kunci: 'tanggalUnggah',
      label: 'Diperbarui',
      nilai: (baris) =>
        new Date(baris.tanggalPublikasi ?? baris.tanggalDisetujui ?? baris.tanggalUnggah).getTime(),
      render: (baris) =>
        formatTanggal(baris.tanggalPublikasi ?? baris.tanggalDisetujui ?? baris.tanggalUnggah),
    },
    {
      kunci: 'statusVerifikasi',
      label: 'Verifikasi',
      nilai: (baris) => baris.statusVerifikasi,
      render: (baris) => <VerifikasiBadge status={baris.statusVerifikasi} />,
    },
    {
      kunci: 'statusPublikasi',
      label: 'Publikasi',
      nilai: (baris) => baris.statusPublikasi,
      render: (baris) => <PublikasiBadge status={baris.statusPublikasi} />,
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (baris) => (
        <span className="inline-flex flex-wrap justify-end gap-1">
          <Button
            varian="halus"
            ukuran="kecil"
            Ikon={Eye}
            onClick={() => navigate(`/balitbang/dokumen/${baris.id}`)}
            aria-label={`Lihat detail ${baris.judul}`}
          >
            Detail
          </Button>
          <AksiBerkas
            jenis="dokumen"
            sumber={baris}
            pengguna={pengguna}
            ukuran="kecil"
            tampilkanInfo
            tampilkanKeterangan
          />
        </span>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Dokumen Terverifikasi"
        judul="Dokumen terverifikasi dan terpublikasi"
        keterangan="Dokumen yang sudah disetujui Admin Balitbang. Dokumen berstatus Belum Dipublikasikan dapat ditayangkan dari halaman detail."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} dokumen` : 'Memuat…'}
          </span>
        }
      />

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="cari-terverifikasi" className="sr-only">
            Cari dokumen terverifikasi
          </label>
          <KotakPencarian
            id="cari-terverifikasi"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul atau kata kunci…"
          />
        </div>
        <PilihFilter
          label="OPD"
          nilai={opd}
          onUbah={(nilaiBaru) => {
            setOpd(nilaiBaru)
            setHalaman(1)
          }}
          opsi={(data?.daftarOpdSemua ?? []).map((item) => ({
            nilai: item.kunci,
            label: item.nama,
          }))}
        />
        <PilihFilter
          label="Sektor"
          nilai={sektor}
          onUbah={(nilaiBaru) => {
            setSektor(nilaiBaru)
            setHalaman(1)
          }}
          opsi={SEKTOR.filter((sektor) => sektor.aktif !== false)}
        />
        <PilihFilter
          label="Publikasi"
          nilai={publikasi}
          onUbah={(nilaiBaru) => {
            setPublikasi(nilaiBaru)
            setHalaman(1)
          }}
          opsi={OPSI_PUBLIKASI}
        />
        <PilihFilter
          label="Tahun"
          nilai={tahunFilter}
          onUbah={(nilaiBaru) => {
            setTahunFilter(nilaiBaru)
            setHalaman(1)
          }}
          opsi={(data?.daftarTahun ?? []).map((tahun) => ({
            nilai: String(tahun),
            label: String(tahun),
          }))}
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
          Memuat dokumen terverifikasi…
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
            Ikon={CheckCircle2}
            judul="Belum ada dokumen terverifikasi"
            keterangan="Dokumen menjadi terverifikasi setelah disetujui Admin Balitbang."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} dokumen terverifikasi.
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
