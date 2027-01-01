import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, Tags, TriangleAlert } from 'lucide-react'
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
  daftarKurasiDokumen,
  opsiKurasi,
} from '../../services/kurasiService'

const PER_HALAMAN = 8

export default function KurasiKlasifikasi() {
  const navigate = useNavigate()
  const { pengguna } = useAuth()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [opd, setOpd] = useState('')
  const [sektor, setSektor] = useState('')
  const [jenis, setJenis] = useState('')
  const [kelengkapan, setKelengkapan] = useState('')
  const [halaman, setHalaman] = useState(1)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data, memuat, galat } = useMuatData(async () => {
    const [daftar, opsi] = await Promise.all([
      daftarKurasiDokumen({
        pengguna,
        cari: cariAktif,
        opd,
        sektor,
        jenis,
        kelengkapan,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
      opsiKurasi({ pengguna }),
    ])
    return { daftar, opsi }
  }, [
    pengguna?.peran,
    pengguna?.email,
    pengguna?.nama,
    cariAktif,
    opd,
    sektor,
    jenis,
    kelengkapan,
    halaman,
  ])

  const daftar = data?.daftar
  const opsi = data?.opsi
  const adaFilter = Boolean(cariAktif || opd || sektor || jenis || kelengkapan)

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setOpd('')
    setSektor('')
    setJenis('')
    setKelengkapan('')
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
        <span className="block max-w-40 text-xs leading-snug">{baris.opdNama}</span>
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
        <div className="max-w-36">
          <p className="text-xs font-medium leading-snug text-ink">{baris.sektorNama}</p>
          <p className="mt-0.5 text-xs leading-snug text-ink-muted">
            {baris.subbidang || 'Belum ada subbidang'}
          </p>
        </div>
      ),
    },
    {
      kunci: 'jenis',
      label: 'Jenis',
      nilai: (baris) => baris.jenisNama,
      render: (baris) => (
        <span className="block max-w-32 text-xs leading-snug">{baris.jenisNama}</span>
      ),
    },
    {
      kunci: 'kataKunci',
      label: 'Kata kunci',
      bisaUrut: false,
      render: (baris) =>
        (baris.kataKunci ?? []).length > 0 ? (
          <div className="flex max-w-48 flex-wrap gap-1">
            {baris.kataKunci.map((kata) => (
              <span
                key={kata}
                className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-ink"
              >
                {kata}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
            Belum ada kata kunci
          </span>
        ),
    },
    {
      kunci: 'kelengkapan',
      label: 'Kelengkapan',
      nilai: (baris) => baris.kelengkapan.jumlah,
      render: (baris) => (
        <div className="min-w-32">
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
              baris.kelengkapan.jumlah === baris.kelengkapan.total
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
            }`}
          >
            {baris.kelengkapan.teks}
          </span>
          {baris.kelengkapan.peringatan.length > 0 && (
            <ul className="mt-1.5 space-y-0.5">
              {baris.kelengkapan.peringatan.map((peringatan) => (
                <li
                  key={peringatan.kode}
                  className="flex items-start gap-1 text-[10px] font-semibold leading-snug text-amber-700 dark:text-amber-300"
                >
                  <TriangleAlert
                    className="mt-0.5 size-3 shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  {peringatan.label}
                </li>
              ))}
            </ul>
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
        <Button
          varian="halus"
          ukuran="kecil"
          Ikon={Eye}
          onClick={() => navigate(`/balitbang/kurasi/${baris.id}`)}
          aria-label={`Kurasi ${baris.judul}`}
        >
          Kurasi
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Kurasi dan Klasifikasi"
        judul="Kurasi dan klasifikasi dokumen"
        keterangan="Tata klasifikasi dokumen agar mudah ditemukan tanpa mengubah substansi kajian milik OPD. Perbaiki sektor, subbidang, jenis dokumen, dan kata kunci."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} dokumen aktif` : 'Memuat…'}
          </span>
        }
      />

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <Tags className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
        <p>
          Dokumen berstatus Diarsipkan tidak ditampilkan. Judul, tahun, ringkasan,
          penyusun, dan berkas tidak dapat diubah di halaman kurasi.
        </p>
      </div>

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(18rem,2fr)_repeat(4,minmax(0,1fr))] xl:items-end">
        <div>
          <label htmlFor="cari-kurasi" className="sr-only">
            Cari dokumen yang dikurasi
          </label>
          <KotakPencarian
            id="cari-kurasi"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul, OPD, kata kunci, atau subbidang…"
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
          label="Kelengkapan"
          nilai={kelengkapan}
          onUbah={(nilaiBaru) => {
            setKelengkapan(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.kelengkapan ?? []}
          semua="Semua kelengkapan"
        />
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {galat.message || 'Data kurasi gagal dimuat. Coba muat ulang halaman.'}
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat daftar kurasi…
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
            Ikon={Tags}
            judul="Belum ada dokumen aktif"
            keterangan="Dokumen yang belum diarsipkan akan tampil di sini untuk dikurasi."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} dokumen aktif.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar?.data ?? []}
            kunciBaris="id"
            tampilkanNomor
            mulaiNomor={(daftar.halaman - 1) * PER_HALAMAN}
            pesanKosong="Tidak ada dokumen yang cocok dengan pencarian atau filter."
            onKlikBaris={(baris) => navigate(`/balitbang/kurasi/${baris.id}`)}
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
