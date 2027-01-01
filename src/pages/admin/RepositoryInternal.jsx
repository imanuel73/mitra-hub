import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Archive, ArchiveRestore, CheckCircle2, ExternalLink, Eye, FolderOpen } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import AccessBadge from '../../components/ui/AccessBadge'
import AksiBerkas from '../../components/ui/AksiBerkas'
import Button from '../../components/ui/Button'
import ConfirmModal from '../../components/ui/ConfirmModal'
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
  daftarRepositoryInternal,
  opsiRepositoryInternal,
} from '../../services/repositoryInternalService'
import {
  arsipkanDokumen,
  keluarkanDariArsip,
} from '../../services/persetujuanService'
import { ambilStatus } from '../../constants/statusDokumen'

const PER_HALAMAN = 8

// Aturan arsip mengikuti service persetujuan: hanya dokumen Terverifikasi
// yang belum diarsipkan.
function bisaDiarsipkan(dokumen) {
  return (
    dokumen.statusVerifikasi === 'terverifikasi' &&
    dokumen.statusPublikasi !== 'diarsipkan'
  )
}

const KELAS_HALAMAN_PUBLIK =
  'inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export default function RepositoryInternal() {
  const navigate = useNavigate()
  const { pengguna } = useAuth()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [opd, setOpd] = useState('')
  const [tahun, setTahun] = useState('')
  const [sektor, setSektor] = useState('')
  const [jenis, setJenis] = useState('')
  const [statusVerifikasi, setStatusVerifikasi] = useState('')
  const [statusPublikasi, setStatusPublikasi] = useState('')
  const [akses, setAkses] = useState('')
  const [halaman, setHalaman] = useState(1)
  const [versi, setVersi] = useState(0)

  const [notifikasi, setNotifikasi] = useState('')
  const [akanDiarsipkan, setAkanDiarsipkan] = useState(null)
  const [alasanArsip, setAlasanArsip] = useState('')
  const [sedangProses, setSedangProses] = useState(false)
  const [akanDikeluarkan, setAkanDikeluarkan] = useState(null)
  const [alasanKeluarkan, setAlasanKeluarkan] = useState('')
  const [sedangProsesKeluarkan, setSedangProsesKeluarkan] = useState(false)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data, memuat, galat } = useMuatData(async () => {
    const [daftar, opsi] = await Promise.all([
      daftarRepositoryInternal({
        pengguna,
        cari: cariAktif,
        opd,
        tahun,
        sektor,
        jenis,
        statusVerifikasi,
        statusPublikasi,
        akses,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
      opsiRepositoryInternal({ pengguna }),
    ])
    return { daftar, opsi }
  }, [
    pengguna?.peran,
    pengguna?.nama,
    cariAktif,
    opd,
    tahun,
    sektor,
    jenis,
    statusVerifikasi,
    statusPublikasi,
    akses,
    halaman,
    versi,
  ])

  const daftar = data?.daftar
  const opsi = data?.opsi
  const adaFilter = Boolean(
    cariAktif ||
      opd ||
      tahun ||
      sektor ||
      jenis ||
      statusVerifikasi ||
      statusPublikasi ||
      akses,
  )

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setOpd('')
    setTahun('')
    setSektor('')
    setJenis('')
    setStatusVerifikasi('')
    setStatusPublikasi('')
    setAkses('')
    setHalaman(1)
  }

  const bukaArsip = (baris) => {
    if (!bisaDiarsipkan(baris)) return
    setAlasanArsip('')
    setAkanDiarsipkan(baris)
  }

  const tutupArsip = () => {
    if (sedangProses) return
    setAkanDiarsipkan(null)
    setAlasanArsip('')
  }

  const konfirmasiArsip = async () => {
    if (!akanDiarsipkan) return
    setSedangProses(true)
    try {
      await arsipkanDokumen(akanDiarsipkan.id, {
        aktor: pengguna?.nama,
        peran: pengguna?.peran,
        opd: pengguna?.opd ?? null,
        alasan: alasanArsip,
      })
      setNotifikasi(
        `Dokumen "${akanDiarsipkan.judul}" diarsipkan. Dokumen hilang dari repository publik, tetapi riwayatnya tetap tersimpan.`,
      )
      setAkanDiarsipkan(null)
      setAlasanArsip('')
      if ((daftar?.data.length ?? 1) - 1 <= 0 && halaman > 1) {
        setHalaman(halaman - 1)
      }
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi(kesalahan.message)
      setAkanDiarsipkan(null)
      setAlasanArsip('')
    } finally {
      setSedangProses(false)
    }
  }

  const bisaDikeluarkan = (baris) => baris.statusVerifikasi === 'diarsipkan'

  const bukaKeluarkan = (baris) => {
    if (!bisaDikeluarkan(baris)) return
    setAlasanKeluarkan('')
    setAkanDikeluarkan(baris)
  }

  const tutupKeluarkan = () => {
    if (sedangProsesKeluarkan) return
    setAkanDikeluarkan(null)
    setAlasanKeluarkan('')
  }

  const konfirmasiKeluarkan = async () => {
    if (!akanDikeluarkan) return
    setSedangProsesKeluarkan(true)
    try {
      const hasil = await keluarkanDariArsip(akanDikeluarkan.id, {
        aktor: pengguna?.nama,
        peran: pengguna?.peran,
        opd: pengguna?.opd ?? null,
        alasan: alasanKeluarkan,
      })
      const labelStatus =
        ambilStatus(hasil.statusDipulihkan)?.label ?? hasil.statusDipulihkan
      setNotifikasi(
        hasil.fallback
          ? `Status sebelumnya tidak dapat ditentukan. Dokumen "${akanDikeluarkan.judul}" dikembalikan ke Terverifikasi (belum dipublikasikan).`
          : `Dokumen "${akanDikeluarkan.judul}" dikeluarkan dari arsip dan dikembalikan ke status ${labelStatus}${
              hasil.statusPublikasiDipulihkan === 'dipublikasikan'
                ? ' serta tampil kembali di repository sesuai hak akses.'
                : ' (belum dipublikasikan).'
            }`,
      )
      setAkanDikeluarkan(null)
      setAlasanKeluarkan('')
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi(kesalahan.message)
      setAkanDikeluarkan(null)
      setAlasanKeluarkan('')
    } finally {
      setSedangProsesKeluarkan(false)
    }
  }

  const kolom = [
    {
      kunci: 'judul',
      label: 'Judul',
      render: (baris) => (
        <div className="max-w-xs min-w-0">
          <p className="font-semibold text-ink">{baris.judul}</p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {baris.kode} · {baris.lokasi || '—'}
          </p>
        </div>
      ),
    },
    {
      kunci: 'opdNama',
      label: 'OPD',
      render: (baris) => (
        <span className="block max-w-44 text-xs leading-snug">{baris.opdNama}</span>
      ),
    },
    {
      kunci: 'tahun',
      label: 'Tahun',
      render: (baris) => baris.tahun,
    },
    {
      kunci: 'sektorNama',
      label: 'Sektor',
      render: (baris) => (
        <span className="block max-w-40 text-xs leading-snug">{baris.sektorNama}</span>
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
      kunci: 'statusVerifikasi',
      label: 'Status Verifikasi',
      nilai: (baris) => baris.statusVerifikasi,
      render: (baris) => <VerifikasiBadge status={baris.statusVerifikasi} />,
    },
    {
      kunci: 'statusPublikasi',
      label: 'Status Publikasi',
      nilai: (baris) => baris.statusPublikasi,
      render: (baris) => <PublikasiBadge status={baris.statusPublikasi} />,
    },
    {
      kunci: 'tingkatAkses',
      label: 'Akses',
      nilai: (baris) => baris.tingkatAkses,
      render: (baris) => <AccessBadge tingkat={baris.tingkatAkses} />,
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (baris) => {
        const bolehArsip = bisaDiarsipkan(baris)
        const tampilDiPublik =
          baris.statusPublikasi === 'dipublikasikan' &&
          baris.tingkatAkses === 'publik'
        return (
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
              onPesan={(pesan) => setNotifikasi(pesan?.teks ?? '')}
            />
            <Button
              varian="kedua"
              ukuran="kecil"
              Ikon={Archive}
              onClick={() => bukaArsip(baris)}
              disabled={!bolehArsip}
              title={
                bolehArsip
                  ? 'Arsipkan dokumen'
                  : baris.statusPublikasi === 'diarsipkan'
                    ? 'Dokumen sudah diarsipkan'
                    : 'Hanya dokumen Terverifikasi yang dapat diarsipkan'
              }
              aria-label={`Arsipkan ${baris.judul}`}
            >
              Arsipkan
            </Button>
            <Button
              varian="kedua"
              ukuran="kecil"
              Ikon={ArchiveRestore}
              onClick={() => bukaKeluarkan(baris)}
              disabled={!bisaDikeluarkan(baris)}
              title={
                bisaDikeluarkan(baris)
                  ? 'Keluarkan dokumen dari arsip'
                  : 'Hanya dokumen berstatus Diarsipkan yang dapat dikeluarkan dari arsip'
              }
              aria-label={`Keluarkan ${baris.judul} dari arsip`}
            >
              Keluarkan dari Arsip
            </Button>
            {tampilDiPublik && (
              <Link
                to={`/repository/${baris.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className={KELAS_HALAMAN_PUBLIK}
                aria-label={`Lihat ${baris.judul} di repository publik`}
              >
                <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden="true" />
                Lihat di repository publik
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
        label="Repository Dokumen"
        judul="Repository dokumen internal"
        keterangan="Telusuri seluruh dokumen dari semua status verifikasi dan publikasi. Halaman ini untuk Admin Balitbang dan Super Admin, berbeda dari repository publik."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} dokumen` : 'Memuat…'}
          </span>
        }
      />

      {notifikasi && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-semibold text-amber-700 dark:text-amber-300"
        >
          <CheckCircle2 className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="flex-1">{notifikasi}</span>
          <button
            type="button"
            onClick={() => setNotifikasi('')}
            className="font-bold underline underline-offset-2"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <div>
          <label htmlFor="cari-repository-internal" className="sr-only">
            Cari dokumen repository internal
          </label>
          <KotakPencarian
            id="cari-repository-internal"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul, OPD, lokasi, kata kunci…"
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
          label="Status Verifikasi"
          nilai={statusVerifikasi}
          onUbah={(nilaiBaru) => {
            setStatusVerifikasi(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.statusVerifikasi ?? []}
          semua="Semua status verifikasi"
        />
        <PilihFilter
          label="Status Publikasi"
          nilai={statusPublikasi}
          onUbah={(nilaiBaru) => {
            setStatusPublikasi(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.statusPublikasi ?? []}
          semua="Semua status publikasi"
        />
        <PilihFilter
          label="Akses"
          nilai={akses}
          onUbah={(nilaiBaru) => {
            setAkses(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.akses ?? []}
          semua="Semua akses"
        />
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Data repository internal gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          role="status"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat repository dokumen…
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
            Ikon={FolderOpen}
            judul="Belum ada dokumen di repository internal"
            keterangan="Dokumen dari OPD akan muncul di sini dari semua status."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} dokumen.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar?.data ?? []}
            kunciBaris="id"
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

      <ConfirmModal
        terbuka={Boolean(akanDiarsipkan)}
        onTutup={tutupArsip}
        judul="Arsipkan dokumen"
        keterangan={
          akanDiarsipkan
            ? `"${akanDiarsipkan.judul}" akan ditandai Diarsipkan dan hilang dari repository publik. Riwayat dokumen tetap tersimpan dan tidak ada penghapusan permanen.`
            : undefined
        }
        labelKonfirmasi="Ya, arsipkan"
        onKonfirmasi={konfirmasiArsip}
        sedangProses={sedangProses}
      >
        <div>
          <label
            htmlFor="alasan-arsip"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Alasan pengarsipan (opsional)
          </label>
          <textarea
            id="alasan-arsip"
            rows={3}
            maxLength={300}
            value={alasanArsip}
            onChange={(event) => setAlasanArsip(event.target.value)}
            placeholder="Contoh: dokumen sudah diganti versi terbaru."
            className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
          />
        </div>
      </ConfirmModal>

      <ConfirmModal
        terbuka={Boolean(akanDikeluarkan)}
        onTutup={tutupKeluarkan}
        judul="Keluarkan dari arsip"
        keterangan={
          akanDikeluarkan
            ? `"${akanDikeluarkan.judul}" akan dikeluarkan dari arsip. Riwayat sebelumnya tetap tersimpan.`
            : undefined
        }
        labelKonfirmasi="Ya, keluarkan"
        onKonfirmasi={konfirmasiKeluarkan}
        sedangProses={sedangProsesKeluarkan}
      >
        <div className="space-y-3">
          <p
            role="note"
            className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-semibold leading-relaxed text-amber-700 dark:text-amber-300"
          >
            Dokumen ini akan kembali tampil sesuai status dan hak aksesnya sebelumnya.
          </p>
          <div>
            <label
              htmlFor="alasan-keluarkan-arsip"
              className="mb-1.5 block text-sm font-semibold text-ink"
            >
              Alasan (opsional)
            </label>
            <textarea
              id="alasan-keluarkan-arsip"
              rows={3}
              maxLength={300}
              value={alasanKeluarkan}
              onChange={(event) => setAlasanKeluarkan(event.target.value)}
              placeholder="Contoh: dokumen kembali diaktifkan untuk ditinjau ulang."
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
            />
          </div>
        </div>
      </ConfirmModal>
    </>
  )
}
