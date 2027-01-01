import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, ExternalLink, Eye } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import AccessBadge from '../../components/ui/AccessBadge'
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
import {
  daftarTerverifikasiOpd,
  opsiTerverifikasiOpd,
} from '../../services/opdDokumenService'
import { formatTanggal } from '../../utils/tanggal'

const PER_HALAMAN = 8

const KELAS_HALAMAN_PUBLIK =
  'inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export default function DokumenTerverifikasi() {
  const { pengguna } = useAuth()
  const navigate = useNavigate()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [tahun, setTahun] = useState('')
  const [sektor, setSektor] = useState('')
  const [jenis, setJenis] = useState('')
  const [statusPublikasi, setStatusPublikasi] = useState('')
  const [halaman, setHalaman] = useState(1)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data: opsi } = useMuatData(
    () => opsiTerverifikasiOpd({ pengguna }),
    [pengguna?.peran, pengguna?.opd, pengguna?.opdNama],
  )

  const { data: daftar, memuat, galat } = useMuatData(
    () =>
      daftarTerverifikasiOpd({
        pengguna,
        cari: cariAktif,
        tahun,
        sektor,
        jenis,
        statusPublikasi,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
    [
      pengguna?.peran,
      pengguna?.opd,
      pengguna?.opdNama,
      cariAktif,
      tahun,
      sektor,
      jenis,
      statusPublikasi,
      halaman,
    ],
  )

  const adaFilter = Boolean(cariAktif || tahun || sektor || jenis || statusPublikasi)

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setTahun('')
    setSektor('')
    setJenis('')
    setStatusPublikasi('')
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
            {baris.kode} · {baris.tahun}
          </p>
        </div>
      ),
    },
    {
      kunci: 'jenisNama',
      label: 'Jenis',
      render: (baris) => (
        <span className="block max-w-36 text-xs leading-snug">{baris.jenisNama}</span>
      ),
    },
    {
      kunci: 'sektorNama',
      label: 'Sektor',
      render: (baris) => (
        <span className="block max-w-36 text-xs leading-snug">{baris.sektorNama}</span>
      ),
    },
    {
      kunci: 'tanggalVerifikasi',
      label: 'Tanggal verifikasi',
      nilai: (baris) => new Date(baris.tanggalVerifikasi ?? 0).getTime() || 0,
      render: (baris) => formatTanggal(baris.tanggalVerifikasi),
    },
    {
      kunci: 'statusVerifikasi',
      label: 'Status verifikasi',
      nilai: (baris) => baris.statusVerifikasi,
      render: (baris) => <VerifikasiBadge status={baris.statusVerifikasi} />,
    },
    {
      kunci: 'statusPublikasi',
      label: 'Status publikasi',
      nilai: (baris) => baris.statusPublikasi,
      render: (baris) => <PublikasiBadge status={baris.statusPublikasi} />,
    },
    {
      kunci: 'tingkatAkses',
      label: 'Tingkat akses',
      nilai: (baris) => baris.tingkatAkses,
      render: (baris) => <AccessBadge tingkat={baris.tingkatAkses} />,
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (baris) => {
        const tampilDiPublik =
          baris.statusPublikasi === 'dipublikasikan' &&
          baris.tingkatAkses === 'publik'
        return (
          <span className="inline-flex flex-wrap justify-end gap-1">
            <Button
              varian="halus"
              ukuran="kecil"
              Ikon={Eye}
              onClick={() => navigate(`/opd/dokumen/${baris.id}`)}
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
            {tampilDiPublik && (
              <Link
                to={`/repository/${baris.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className={KELAS_HALAMAN_PUBLIK}
                aria-label={`Lihat ${baris.judul} di repository publik`}
              >
                <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden="true" />
                Lihat di repository
              </Link>
            )}
          </span>
        )
      },
    },
  ]

  return (
    <>
      <PageHeader
        label="Dokumen Terverifikasi"
        judul="Dokumen OPD Anda yang sudah terverifikasi"
        keterangan="Dokumen yang lolos pemeriksaan. Status verifikasi dan status publikasi ditampilkan terpisah: dokumen terverifikasi belum tentu sudah dipublikasikan."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} dokumen` : 'Memuat…'}
          </span>
        }
      />

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <div>
          <label htmlFor="cari-terverifikasi-opd" className="sr-only">
            Cari dokumen terverifikasi
          </label>
          <KotakPencarian
            id="cari-terverifikasi-opd"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul atau kata kunci…"
          />
        </div>
        <PilihFilter
          label="Tahun"
          nilai={tahun}
          onUbah={(nilaiBaru) => {
            setTahun(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.tahun ?? []}
          semua="Semua tahun"
        />
        <PilihFilter
          label="Sektor"
          nilai={sektor}
          onUbah={(nilaiBaru) => {
            setSektor(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.sektor ?? []}
          semua="Semua sektor"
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
        <PilihFilter
          label="Status publikasi"
          nilai={statusPublikasi}
          onUbah={(nilaiBaru) => {
            setStatusPublikasi(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.statusPublikasi ?? []}
          semua="Semua status publikasi"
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
            keterangan="Dokumen OPD Anda yang lolos pemeriksaan akan muncul di sini."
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
