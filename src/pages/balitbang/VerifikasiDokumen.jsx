import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileWarning,
  UserPlus,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KartuStatistik from '../../components/ui/KartuStatistik'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Modal from '../../components/ui/Modal'
import Paginasi from '../../components/ui/Paginasi'
import PesanKosong from '../../components/ui/PesanKosong'
import PilihFilter from '../../components/ui/PilihFilter'
import TabelData from '../../components/ui/TabelData'
import VerifikasiBadge from '../../components/ui/VerifikasiBadge'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { AMBANG_VERIFIKASI_HARI } from '../../constants/ambangWaktu'
import { daftarPengguna } from '../../services/penggunaService'
import {
  daftarAntreanVerifikasi,
  opsiAntreanVerifikasi,
  ringkasanAntreanVerifikasi,
  tugaskanVerifikator,
} from '../../services/verifikasiService'
import { formatTanggal } from '../../utils/tanggal'

const PER_HALAMAN = 8

export default function VerifikasiDokumen() {
  const navigate = useNavigate()
  const { pengguna } = useAuth()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [opd, setOpd] = useState('')
  const [tahun, setTahun] = useState('')
  const [sektor, setSektor] = useState('')
  const [verifikator, setVerifikator] = useState('')
  const [status, setStatus] = useState('')
  const [halaman, setHalaman] = useState(1)
  const [versi, setVersi] = useState(0)

  const [notifikasi, setNotifikasi] = useState(null)
  const [akanTugaskan, setAkanTugaskan] = useState(null)
  const [pilihanVerifikator, setPilihanVerifikator] = useState('')
  const [sedangTugaskan, setSedangTugaskan] = useState(false)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data, memuat, galat } = useMuatData(async () => {
    const [daftar, ringkasan, opsi, daftarVerifikator] = await Promise.all([
      daftarAntreanVerifikasi({
        pengguna,
        cari: cariAktif,
        opd,
        tahun,
        sektor,
        verifikator,
        status,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
      ringkasanAntreanVerifikasi({ pengguna }),
      opsiAntreanVerifikasi({ pengguna }),
      daftarPengguna({ peran: 'verifikator', aktif: true }),
    ])
    return { daftar, ringkasan, opsi, daftarVerifikator }
  }, [
    pengguna?.peran,
    pengguna?.email,
    pengguna?.nama,
    cariAktif,
    opd,
    tahun,
    sektor,
    verifikator,
    status,
    halaman,
    versi,
  ])

  const daftar = data?.daftar
  const ringkasan = data?.ringkasan
  const opsi = data?.opsi
  const daftarVerifikator = data?.daftarVerifikator ?? []
  const adaFilter = Boolean(
    cariAktif || opd || tahun || sektor || verifikator || status,
  )

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setOpd('')
    setTahun('')
    setSektor('')
    setVerifikator('')
    setStatus('')
    setHalaman(1)
  }

  const bukaTugaskan = (baris) => {
    setPilihanVerifikator(baris.verifikator ?? '')
    setAkanTugaskan(baris)
  }

  const simpanTugaskan = async () => {
    if (!akanTugaskan) return
    if (!pilihanVerifikator) {
      setNotifikasi({ jenis: 'galat', teks: 'Verifikator wajib dipilih.' })
      return
    }
    setSedangTugaskan(true)
    try {
      await tugaskanVerifikator(akanTugaskan.id, pilihanVerifikator, {
        aktor: pengguna?.nama ?? 'Admin Balitbang',
        peran: pengguna?.peran,
      })
      setNotifikasi({
        jenis: 'sukses',
        teks: `Dokumen "${akanTugaskan.judul}" ditugaskan kepada ${pilihanVerifikator}. Penugasan tercatat di riwayat.`,
      })
      setAkanTugaskan(null)
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
      setAkanTugaskan(null)
    } finally {
      setSedangTugaskan(false)
    }
  }

  const kolom = [
    {
      kunci: 'judul',
      label: 'Judul kajian',
      render: (baris) => (
        <div className="max-w-xs min-w-0">
          <p className="font-semibold text-ink">{baris.judul}</p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {baris.kode} · {baris.jenisNama}
          </p>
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
      kunci: 'tahun',
      label: 'Tahun',
      nilai: (baris) => baris.tahun,
    },
    {
      kunci: 'sektor',
      label: 'Sektor',
      nilai: (baris) => baris.sektorNama,
      render: (baris) => (
        <span className="block max-w-36 text-xs leading-snug">{baris.sektorNama}</span>
      ),
    },
    {
      kunci: 'tanggalPengajuan',
      label: 'Tanggal pengajuan',
      nilai: (baris) => new Date(baris.tanggalPengajuan).getTime() || 0,
      render: (baris) => formatTanggal(baris.tanggalPengajuan),
    },
    {
      kunci: 'statusVerifikasi',
      label: 'Status',
      nilai: (baris) => baris.statusVerifikasi,
      render: (baris) => <VerifikasiBadge status={baris.statusVerifikasi} />,
    },
    {
      kunci: 'verifikator',
      label: 'Verifikator',
      nilai: (baris) => baris.verifikator ?? '',
      render: (baris) =>
        baris.belumDitugaskan ? (
          <span className="inline-flex rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
            Belum ditugaskan
          </span>
        ) : (
          <span className="text-xs font-medium text-ink">{baris.verifikator}</span>
        ),
    },
    {
      kunci: 'lamaMenungguHari',
      label: 'Lama menunggu (hari)',
      nilai: (baris) => baris.lamaMenungguHari,
      render: (baris) => (
        <div className="whitespace-nowrap">
          <span className="text-xs font-semibold text-ink">
            {baris.lamaMenungguHari} hari
          </span>
          {baris.melewatiAmbang && (
            <span className="mt-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-red-600 dark:text-red-400">
              <FileWarning className="size-3" strokeWidth={2} aria-hidden="true" />
              Lewat ambang {AMBANG_VERIFIKASI_HARI} hari
            </span>
          )}
        </div>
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
            onClick={() => navigate(`/balitbang/dokumen/${baris.id}`)}
            aria-label={`Lihat detail ${baris.judul}`}
          >
            Detail
          </Button>
          <Button
            varian="halus"
            ukuran="kecil"
            Ikon={UserPlus}
            onClick={() => bukaTugaskan(baris)}
            aria-label={`${baris.belumDitugaskan ? 'Tugaskan' : 'Ganti verifikator'} untuk ${baris.judul}`}
          >
            {baris.belumDitugaskan ? 'Tugaskan' : 'Ganti Verifikator'}
          </Button>
        </span>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Verifikasi Dokumen"
        judul="Antrean verifikasi dokumen"
        keterangan="Dokumen berstatus Menunggu Verifikasi, Dalam Pemeriksaan, dan Diajukan Kembali dari seluruh OPD. Tugaskan verifikator atau ganti penugasan, lalu buka detail untuk memeriksa."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} dokumen` : 'Memuat…'}
          </span>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <KartuStatistik
          label="Belum ditugaskan"
          nilai={ringkasan ? ringkasan.belumDitugaskan : '…'}
          keterangan="Dokumen antrean tanpa verifikator"
          Ikon={UserPlus}
          sorotan={Boolean(ringkasan?.belumDitugaskan)}
        />
        <KartuStatistik
          label="Dalam pemeriksaan"
          nilai={ringkasan ? ringkasan.dalamPemeriksaan : '…'}
          keterangan="Sedang diperiksa verifikator"
          Ikon={ClipboardCheck}
        />
        <KartuStatistik
          label="Diajukan kembali"
          nilai={ringkasan ? ringkasan.diajukanKembali : '…'}
          keterangan="Kiriman ulang setelah perbaikan"
          Ikon={CheckCircle2}
        />
      </div>

      {notifikasi?.teks && (
        <div
          role={notifikasi.jenis === 'galat' ? 'alert' : 'status'}
          className={`mb-4 flex items-start gap-2 rounded-xl border p-3 text-xs font-semibold ${
            notifikasi.jenis === 'galat'
              ? 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          <CheckCircle2 className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="flex-1">{notifikasi.teks}</span>
          <button
            type="button"
            onClick={() => setNotifikasi(null)}
            className="font-bold underline underline-offset-2"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(18rem,2fr)_repeat(5,minmax(0,1fr))] xl:items-end">
        <div>
          <label htmlFor="cari-verifikasi-dokumen" className="sr-only">
            Cari antrean verifikasi
          </label>
          <KotakPencarian
            id="cari-verifikasi-dokumen"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul, kode, OPD, atau verifikator…"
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
          label="Verifikator"
          nilai={verifikator}
          onUbah={(nilaiBaru) => {
            setVerifikator(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.verifikator ?? []}
          semua="Semua verifikator"
        />
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {galat.message || 'Data antrean verifikasi gagal dimuat. Coba muat ulang halaman.'}
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat antrean verifikasi…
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
            Ikon={ClipboardCheck}
            judul="Antrean verifikasi kosong"
            keterangan="Belum ada dokumen yang menunggu pemeriksaan."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} dokumen antrean.
            {ringkasan?.melewatiAmbang > 0
              ? ` ${ringkasan.melewatiAmbang} dokumen menunggu lebih dari ${AMBANG_VERIFIKASI_HARI} hari.`
              : ''}
          </p>
          <TabelData
            kolom={kolom}
            data={daftar?.data ?? []}
            kunciBaris="id"
            tampilkanNomor
            mulaiNomor={(daftar.halaman - 1) * PER_HALAMAN}
            pesanKosong="Tidak ada dokumen yang cocok dengan pencarian atau filter."
            onKlikBaris={(baris) => navigate(`/balitbang/dokumen/${baris.id}`)}
          />
          <Paginasi
            halaman={daftar?.halaman ?? 1}
            totalHalaman={daftar?.totalHalaman ?? 1}
            onGanti={setHalaman}
          />
        </>
      )}

      <Modal
        terbuka={Boolean(akanTugaskan)}
        onTutup={() => setAkanTugaskan(null)}
        judul={
          akanTugaskan?.belumDitugaskan
            ? 'Tugaskan verifikator'
            : 'Ganti verifikator'
        }
        keterangan={
          akanTugaskan
            ? `"${akanTugaskan.judul}" akan muncul di daftar Tugas Saya verifikator yang dipilih.`
            : undefined
        }
        aksi={
          <>
            <Button
              varian="kedua"
              onClick={() => setAkanTugaskan(null)}
              disabled={sedangTugaskan}
            >
              Batal
            </Button>
            <Button
              Ikon={UserPlus}
              onClick={simpanTugaskan}
              disabled={sedangTugaskan || !pilihanVerifikator}
            >
              {sedangTugaskan ? 'Menyimpan…' : 'Simpan penugasan'}
            </Button>
          </>
        }
      >
        <div>
          <label
            htmlFor="verifikasi-pilih-verifikator"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Verifikator
          </label>
          <select
            id="verifikasi-pilih-verifikator"
            value={pilihanVerifikator}
            onChange={(event) => setPilihanVerifikator(event.target.value)}
            className="w-full cursor-pointer rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
          >
            <option value="">Pilih verifikator</option>
            {daftarVerifikator.map((item) => (
              <option key={item.email} value={item.nama}>
                {item.nama}
              </option>
            ))}
          </select>
          {akanTugaskan?.verifikator && (
            <p className="mt-2 text-xs text-ink-muted">
              Saat ini ditugaskan kepada {akanTugaskan.verifikator}.
            </p>
          )}
        </div>
      </Modal>
    </>
  )
}
