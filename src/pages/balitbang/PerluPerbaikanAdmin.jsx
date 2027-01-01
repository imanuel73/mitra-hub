import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BellRing, CheckCircle2, Eye, FileWarning } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Paginasi from '../../components/ui/Paginasi'
import PesanKosong from '../../components/ui/PesanKosong'
import PilihFilter from '../../components/ui/PilihFilter'
import TabelData from '../../components/ui/TabelData'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { AMBANG_PERBAIKAN_HARI } from '../../constants/ambangWaktu'
import {
  daftarPerluPerbaikan,
  kirimPengingatPerbaikan,
  opsiPerluPerbaikan,
} from '../../services/perluPerbaikanService'
import { formatTanggal } from '../../utils/tanggal'

const PER_HALAMAN = 8

export default function PerluPerbaikanAdmin() {
  const navigate = useNavigate()
  const { pengguna } = useAuth()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [opd, setOpd] = useState('')
  const [tahun, setTahun] = useState('')
  const [verifikator, setVerifikator] = useState('')
  const [keterlambatan, setKeterlambatan] = useState('')
  const [halaman, setHalaman] = useState(1)

  const [notifikasi, setNotifikasi] = useState(null)
  const [sedangPengingat, setSedangPengingat] = useState(null)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data, memuat, galat } = useMuatData(async () => {
    const [daftar, opsi] = await Promise.all([
      daftarPerluPerbaikan({
        pengguna,
        cari: cariAktif,
        opd,
        tahun,
        verifikator,
        keterlambatan,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
      opsiPerluPerbaikan({ pengguna }),
    ])
    return { daftar, opsi }
  }, [
    pengguna?.peran,
    pengguna?.email,
    pengguna?.nama,
    cariAktif,
    opd,
    tahun,
    verifikator,
    keterlambatan,
    halaman,
  ])

  const daftar = data?.daftar
  const opsi = data?.opsi
  const adaFilter = Boolean(
    cariAktif || opd || tahun || verifikator || keterlambatan,
  )

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setOpd('')
    setTahun('')
    setVerifikator('')
    setKeterlambatan('')
    setHalaman(1)
  }

  const kirimPengingat = async (baris) => {
    setSedangPengingat(baris.id)
    try {
      await kirimPengingatPerbaikan(baris.id, { pengguna })
      setNotifikasi({
        jenis: 'sukses',
        teks: `Pengingat perbaikan untuk ${baris.opdNama} dicatat di riwayat aktivitas. Sistem notifikasi belum tersedia, jadi belum ada notifikasi masuk yang dibuat.`,
      })
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
    } finally {
      setSedangPengingat(null)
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
        <span className="block max-w-40 text-xs leading-snug">{baris.opdNama}</span>
      ),
    },
    {
      kunci: 'tahun',
      label: 'Tahun',
      nilai: (baris) => baris.tahun,
    },
    {
      kunci: 'verifikatorPengembali',
      label: 'Verifikator pengembali',
      nilai: (baris) => baris.verifikatorPengembali ?? '',
      render: (baris) =>
        baris.verifikatorPengembali ? (
          <span className="block max-w-32 text-xs leading-snug">
            {baris.verifikatorPengembali}
          </span>
        ) : (
          <span className="text-xs text-ink-muted">—</span>
        ),
    },
    {
      kunci: 'tanggalDikembalikan',
      label: 'Tanggal dikembalikan',
      nilai: (baris) => new Date(baris.tanggalDikembalikan).getTime() || 0,
      render: (baris) => formatTanggal(baris.tanggalDikembalikan),
    },
    {
      kunci: 'ringkasanCatatan',
      label: 'Ringkasan catatan perbaikan',
      bisaUrut: false,
      render: (baris) => (
        <p className="max-w-64 text-xs leading-relaxed text-ink">
          {baris.ringkasanCatatan || '—'}
        </p>
      ),
    },
    {
      kunci: 'lamaMenungguPerbaikanHari',
      label: 'Lama menunggu (hari)',
      nilai: (baris) => baris.lamaMenungguPerbaikanHari,
      render: (baris) => (
        <div className="whitespace-nowrap">
          <span className="text-xs font-semibold text-ink">
            {baris.lamaMenungguPerbaikanHari} hari
          </span>
          {baris.melewatiAmbang && (
            <span className="mt-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-red-600 dark:text-red-400">
              <FileWarning className="size-3" strokeWidth={2} aria-hidden="true" />
              Melewati ambang {AMBANG_PERBAIKAN_HARI} hari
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
            onClick={() => navigate(`/balitbang/perlu-perbaikan/${baris.id}`)}
            aria-label={`Lihat detail ${baris.judul}`}
          >
            Detail
          </Button>
          <Button
            varian="halus"
            ukuran="kecil"
            Ikon={BellRing}
            onClick={() => kirimPengingat(baris)}
            disabled={sedangPengingat === baris.id}
            aria-label={`Kirim pengingat untuk ${baris.judul}`}
          >
            {sedangPengingat === baris.id ? 'Mengirim…' : 'Kirim Pengingat'}
          </Button>
        </span>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Dokumen Perlu Perbaikan"
        judul="Dokumen yang perlu diperbaiki OPD"
        keterangan="Dokumen berstatus Perlu Perbaikan dari seluruh OPD. Halaman ini hanya baca; Admin dapat mengirim pengingat kepada OPD."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} dokumen` : 'Memuat…'}
          </span>
        }
      />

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

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(18rem,2fr)_repeat(4,minmax(0,1fr))] xl:items-end">
        <div>
          <label htmlFor="cari-perlu-perbaikan-admin" className="sr-only">
            Cari dokumen perlu perbaikan
          </label>
          <KotakPencarian
            id="cari-perlu-perbaikan-admin"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul, OPD, verifikator, atau catatan…"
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
          label="Verifikator"
          nilai={verifikator}
          onUbah={(nilaiBaru) => {
            setVerifikator(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.verifikator ?? []}
          semua="Semua verifikator"
        />
        <PilihFilter
          label="Status keterlambatan"
          nilai={keterlambatan}
          onUbah={(nilaiBaru) => {
            setKeterlambatan(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.keterlambatan ?? []}
          semua="Semua status"
        />
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {galat.message || 'Data dokumen perlu perbaikan gagal dimuat. Coba muat ulang halaman.'}
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat dokumen perlu perbaikan…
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
            Ikon={FileWarning}
            judul="Tidak ada dokumen perlu perbaikan"
            keterangan="Dokumen yang dikembalikan kepada OPD akan tampil di sini."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} dokumen perlu
            perbaikan. Klik baris untuk membuka catatan lengkap.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar?.data ?? []}
            kunciBaris="id"
            tampilkanNomor
            mulaiNomor={(daftar.halaman - 1) * PER_HALAMAN}
            pesanKosong="Tidak ada dokumen yang cocok dengan pencarian atau filter."
            onKlikBaris={(baris) =>
              navigate(`/balitbang/perlu-perbaikan/${baris.id}`)
            }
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
