import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CheckCircle2, Eye, RotateCcw, Send, Upload } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import AksiBerkas from '../../components/ui/AksiBerkas'
import Button from '../../components/ui/Button'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Modal from '../../components/ui/Modal'
import Paginasi from '../../components/ui/Paginasi'
import PesanKosong from '../../components/ui/PesanKosong'
import PilihFilter from '../../components/ui/PilihFilter'
import PublikasiBadge from '../../components/ui/PublikasiBadge'
import TabelData from '../../components/ui/TabelData'
import VerifikasiBadge from '../../components/ui/VerifikasiBadge'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { SEKTOR, ambilSektor } from '../../constants/sektor'
import { JENIS_DOKUMEN, ambilJenisDokumen } from '../../constants/jenisDokumen'
import { ambilTingkatAkses } from '../../constants/tingkatAkses'
import { STATUS_VERIFIKASI, ambilStatus } from '../../constants/statusDokumen'
import { formatTanggal } from '../../utils/tanggal'
import { detailOpd } from '../../services/opdService'
import {
  daftarDokumen,
  daftarTahunDokumen,
  kirimDokumen,
} from '../../services/dokumenService'

const PER_HALAMAN = 8

const OPSI_STATUS = STATUS_VERIFIKASI.map((kunci) => ({
  kunci,
  label: ambilStatus(kunci)?.label ?? kunci,
}))

export default function DokumenSaya() {
  const { pengguna } = useAuth()
  const lokasi = useLocation()
  const navigate = useNavigate()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [status, setStatus] = useState('')
  const [sektor, setSektor] = useState('')
  const [jenis, setJenis] = useState('')
  const [tahunFilter, setTahunFilter] = useState('')
  const [halaman, setHalaman] = useState(1)
  const [versi, setVersi] = useState(0)

  const [notifikasi, setNotifikasi] = useState(lokasi.state?.pesan ?? '')
  const [detail, setDetail] = useState(null)
  const [akanKirim, setAkanKirim] = useState(null)
  const [sedangKirim, setSedangKirim] = useState(false)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  useEffect(() => {
    if (lokasi.state?.pesan) {
      navigate(lokasi.pathname, { replace: true, state: null })
    }
  }, [lokasi.pathname, lokasi.state, navigate])

  const { data, memuat, galat } = useMuatData(async () => {
    const opd = await detailOpd(pengguna?.opd)
    const kunciOpd = opd?.kunci ?? '__tidak_ada__'
    const [daftar, daftarTahun] = await Promise.all([
      daftarDokumen({
        opd: kunciOpd,
        cari: cariAktif,
        status,
        sektor,
        jenis,
        tahun: tahunFilter,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
      daftarTahunDokumen(),
    ])
    return { daftar, daftarTahun }
  }, [pengguna?.opd, pengguna?.opdNama, cariAktif, status, sektor, jenis, tahunFilter, halaman, versi])

  const daftar = data?.daftar
  const adaFilter = Boolean(cariAktif || status || sektor || jenis || tahunFilter)

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setStatus('')
    setSektor('')
    setJenis('')
    setTahunFilter('')
    setHalaman(1)
  }

  const kirimSekarang = async () => {
    if (!akanKirim) return
    setSedangKirim(true)
    try {
      await kirimDokumen(akanKirim.id, { aktor: pengguna?.nama })
      setNotifikasi(
        `"${akanKirim.judul}" sudah dikirim dan menunggu verifikasi.`,
      )
      setAkanKirim(null)
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi(kesalahan.message)
    } finally {
      setSedangKirim(false)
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
            {baris.kode} · {baris.tahun} · {formatTanggal(baris.tanggalUnggah)}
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
      kunci: 'jenis',
      label: 'Jenis',
      nilai: (baris) => ambilJenisDokumen(baris.jenis)?.nama ?? '',
      render: (baris) => ambilJenisDokumen(baris.jenis)?.nama ?? '—',
    },
    {
      kunci: 'statusVerifikasi',
      label: 'Status',
      render: (baris) => <VerifikasiBadge status={baris.statusVerifikasi} />,
    },
    {
      kunci: 'statusPublikasi',
      label: 'Publikasi',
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
            onClick={() => setDetail(baris)}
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
          {baris.statusVerifikasi === 'draft' && (
            <Button
              varian="kedua"
              ukuran="kecil"
              Ikon={Send}
              onClick={() => setAkanKirim(baris)}
              aria-label={`Kirim ${baris.judul}`}
              title="Kirim untuk verifikasi"
            >
              Kirim
            </Button>
          )}
          {baris.statusVerifikasi === 'perlu_perbaikan' && (
            <Button
              varian="kedua"
              ukuran="kecil"
              Ikon={RotateCcw}
              onClick={() => navigate(`/opd/dokumen/${baris.id}`)}
              aria-label={`Perbaiki ${baris.judul}`}
              title="Buka detail dan perbaiki"
            >
              Perbaiki
            </Button>
          )}
        </span>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Dokumen Saya"
        judul="Dokumen OPD Anda"
        keterangan="Semua dokumen yang diunggah OPD Anda, lengkap dengan status verifikasi dan status publikasi."
        aksi={
          <Link
            to="/opd/unggah-kajian"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            <Upload className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Unggah kajian
          </Link>
        }
      />

      <p className="mb-4 rounded-xl border border-line bg-surface-muted/60 px-3 py-2 text-xs text-ink-muted">
        Data contoh disimpan sementara di memori peramban. Muat ulang halaman
        akan mengembalikan data ke kondisi awal.
      </p>

      {notifikasi && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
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

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_11rem_11rem_11rem_8rem] lg:items-end">
        <div>
          <label htmlFor="cari-dokumen-saya" className="sr-only">
            Cari dokumen
          </label>
          <KotakPencarian
            id="cari-dokumen-saya"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul, kode, atau kata kunci…"
            className="lg:pb-0.5"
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
          label="Jenis"
          nilai={jenis}
          onUbah={(nilaiBaru) => {
            setJenis(nilaiBaru)
            setHalaman(1)
          }}
          opsi={JENIS_DOKUMEN.filter((jenis) => jenis.aktif !== false)}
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
          Memuat dokumen…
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
            judul="Belum ada dokumen"
            keterangan="Dokumen yang Anda unggah akan muncul di sini."
            aksi={
              <Link
                to="/opd/unggah-kajian"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                <Upload className="size-4" strokeWidth={1.75} aria-hidden="true" />
                Unggah kajian baru
              </Link>
            }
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
            pesanKosong="Tidak ada dokumen yang cocok dengan pencarian atau filter."
          />
          <Paginasi
            halaman={daftar?.halaman ?? 1}
            totalHalaman={daftar?.totalHalaman ?? 1}
            onGanti={setHalaman}
          />
        </>
      )}

      <Modal
        terbuka={Boolean(detail)}
        onTutup={() => setDetail(null)}
        judul={detail?.judul ?? 'Detail dokumen'}
        keterangan={detail ? `${detail.kode} · ${detail.opdNama}` : undefined}
        lebar="max-w-2xl"
        aksi={
          detail ? (
            <>
              {detail.statusVerifikasi === 'perlu_perbaikan' && (
                <Button
                  Ikon={RotateCcw}
                  onClick={() => navigate(`/opd/dokumen/${detail.id}`)}
                >
                  Buka detail dan perbaiki
                </Button>
              )}
              {detail.statusVerifikasi === 'draft' && (
                <Button
                  Ikon={Send}
                  onClick={() => {
                    setAkanKirim(detail)
                    setDetail(null)
                  }}
                >
                  Kirim untuk verifikasi
                </Button>
              )}
              {detail.statusVerifikasi !== 'perlu_perbaikan' && (
                <Button
                  varian="kedua"
                  onClick={() => navigate(`/opd/dokumen/${detail.id}`)}
                >
                  Buka detail
                </Button>
              )}
            </>
          ) : null
        }
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <VerifikasiBadge status={detail.statusVerifikasi} />
              <PublikasiBadge status={detail.statusPublikasi} />
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {[
                ['Tahun', detail.tahun],
                ['Jenis', ambilJenisDokumen(detail.jenis)?.nama ?? '—'],
                ['Sektor', ambilSektor(detail.sektor)?.nama ?? '—'],
                ['Subbidang', detail.subbidang || '—'],
                ['Lokasi', detail.lokasi || '—'],
                ['Penyusun', detail.penyusun || '—'],
                ['Status akses', ambilTingkatAkses(detail.tingkatAkses)?.nama ?? '—'],
                ['Izin unduh', detail.izinUnduh ? 'Diizinkan' : 'Tidak diizinkan'],
                ['Sumber', detail.sumber || '—'],
                ['Berkas', detail.berkas?.nama ?? 'Belum ada berkas'],
                ['Tanggal unggah', formatTanggal(detail.tanggalUnggah)],
                ['Kata kunci', (detail.kataKunci ?? []).join(', ') || '—'],
              ].map(([label, isi]) => (
                <div key={label}>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    {label}
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">{isi}</dd>
                </div>
              ))}
            </dl>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                Ringkasan
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                {detail.ringkasan || '—'}
              </p>
            </div>

            {detail.catatanVerifikasi && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-amber-700 dark:text-amber-300">
                  Catatan verifikator
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink">
                  {detail.catatanVerifikasi}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        terbuka={Boolean(akanKirim)}
        onTutup={() => setAkanKirim(null)}
        judul="Kirim dokumen untuk verifikasi?"
        keterangan={
          akanKirim
            ? `"${akanKirim.judul}" akan masuk antrean verifikasi Balitbang.`
            : undefined
        }
        aksi={
          <>
            <Button varian="kedua" onClick={() => setAkanKirim(null)}>
              Batal
            </Button>
            <Button Ikon={Send} onClick={kirimSekarang} disabled={sedangKirim}>
              {sedangKirim ? 'Mengirim…' : 'Ya, kirim'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-muted">
          Setelah dikirim, Anda tidak dapat mengubah dokumen sampai verifikator
          memberi keputusan.
        </p>
      </Modal>
    </>
  )
}
