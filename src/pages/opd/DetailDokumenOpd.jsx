import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  FileText,
  Save,
  Send,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import AksiBerkas from '../../components/ui/AksiBerkas'
import Button from '../../components/ui/Button'
import KotakCentang from '../../components/ui/KotakCentang'
import PesanKosong from '../../components/ui/PesanKosong'
import PublikasiBadge from '../../components/ui/PublikasiBadge'
import UnggahBerkas, { ukuranBerkas } from '../../components/ui/UnggahBerkas'
import VerifikasiBadge from '../../components/ui/VerifikasiBadge'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { JENIS_DOKUMEN, ambilJenisDokumen } from '../../constants/jenisDokumen'
import { SEKTOR, ambilSektor } from '../../constants/sektor'
import { TINGKAT_AKSES, ambilTingkatAkses } from '../../constants/tingkatAkses'
import { ambilStatus } from '../../constants/statusDokumen'
import { PENGATURAN_AWAL, terimaBerkas } from '../../constants/pengaturan'
import { detailOpd } from '../../services/opdService'
import { ambilPengaturan, periksaBerkasPengaturan } from '../../services/pengaturanService'
import {
  detailDokumen,
  kirimDokumen,
  perbaruiDokumenOpd,
} from '../../services/dokumenService'
import {
  ajukanKembali,
  catatanPerbaikanDokumen,
  riwayatStatusDokumen,
} from '../../services/verifikasiService'
import { formatTanggal, formatWaktu } from '../../utils/tanggal'
import {
  labelFormatBerkas,
  metadataBerkasDokumen,
} from '../../services/berkasService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:cursor-not-allowed disabled:bg-surface-muted/50 disabled:text-ink-muted aria-[invalid=true]:border-red-500'

const KELAS_LABEL = 'mb-1.5 block text-sm font-semibold text-ink'

const TAHUN_TERSEDIA = Array.from(
  { length: 7 },
  (_, indeks) => new Date().getFullYear() - indeks,
)

const STATUS_BOLEH_DIUBAH = ['draft', 'perlu_perbaikan']

function Bidang({ id, label, wajib, galat, keterangan, children }) {
  return (
    <div>
      <label htmlFor={id} className={KELAS_LABEL}>
        {label}
        {wajib && <span className="ml-1 text-accent">*</span>}
      </label>
      {children}
      {keterangan && !galat && (
        <p className="mt-1.5 text-xs text-ink-muted">{keterangan}</p>
      )}
      {galat && (
        <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
          {galat}
        </p>
      )}
    </div>
  )
}

function validasi(nilai) {
  const galat = {}
  if (!nilai.judul.trim()) galat.judul = 'Judul kajian wajib diisi.'
  if (!nilai.tahun) galat.tahun = 'Tahun kajian wajib dipilih.'
  if (!nilai.jenis) galat.jenis = 'Jenis dokumen wajib dipilih.'
  if (!nilai.sektor) galat.sektor = 'Sektor kajian wajib dipilih.'
  if (!nilai.lokasi.trim()) galat.lokasi = 'Lokasi kajian wajib diisi.'
  if (!nilai.ringkasan.trim()) galat.ringkasan = 'Ringkasan wajib diisi.'
  if (!nilai.kataKunci.trim()) galat.kataKunci = 'Isi minimal satu kata kunci.'
  if (!nilai.sumber.trim()) galat.sumber = 'Sumber dokumen wajib diisi.'
  if (!nilai.tingkatAkses) galat.tingkatAkses = 'Status akses wajib dipilih.'
  return galat
}

export default function DetailDokumenOpd() {
  const { id } = useParams()
  const { pengguna } = useAuth()
  const navigate = useNavigate()

  const [versi, setVersi] = useState(0)
  const [nilai, setNilai] = useState(null)
  const [berkasBaru, setBerkasBaru] = useState(null)
  const [galat, setGalat] = useState({})
  const [notifikasi, setNotifikasi] = useState(null)
  const [sedangSimpan, setSedangSimpan] = useState(false)

  const { data: pengaturanSistem } = useMuatData(() => ambilPengaturan(), [])
  const pengaturanAktif = pengaturanSistem ?? PENGATURAN_AWAL

  const { data, memuat, galat: galatMuat } = useMuatData(async () => {
    const opd = await detailOpd(pengguna?.opd)
    const dokumen = await detailDokumen(id)
    if (!dokumen) return { dokumen: null, opd, catatan: [], riwayat: [] }
    const [catatan, riwayat] = await Promise.all([
      catatanPerbaikanDokumen(id),
      riwayatStatusDokumen(id),
    ])
    return { dokumen, opd, catatan, riwayat }
  }, [id, pengguna?.opd, pengguna?.opdNama, versi])

  useEffect(() => {
    if (!data?.dokumen) return
    const dokumen = data.dokumen
    setNilai({
      judul: dokumen.judul ?? '',
      tahun: String(dokumen.tahun ?? ''),
      jenis: dokumen.jenis ?? '',
      sektor: dokumen.sektor ?? '',
      subbidang: dokumen.subbidang ?? '',
      lokasi: dokumen.lokasi ?? '',
      penyusun: dokumen.penyusun ?? '',
      ringkasan: dokumen.ringkasan ?? '',
      kataKunci: (dokumen.kataKunci ?? []).join(', '),
      sumber: dokumen.sumber ?? '',
      tingkatAkses: dokumen.tingkatAkses ?? '',
      izinUnduh: Boolean(dokumen.izinUnduh),
    })
    setBerkasBaru(null)
    setGalat({})
  }, [data])

  const dokumen = data?.dokumen
  const opd = data?.opd
  const catatan = data?.catatan ?? []
  const riwayat = data?.riwayat ?? []

  const milikOpd = Boolean(dokumen && opd && dokumen.opd === opd.kunci)
  const bolehUbah =
    milikOpd && STATUS_BOLEH_DIUBAH.includes(dokumen?.statusVerifikasi)
  const perluPerbaikan = dokumen?.statusVerifikasi === 'perlu_perbaikan'

  const ubah = (kunci) => (event) => {
    setNilai((sebelumnya) => ({ ...sebelumnya, [kunci]: event.target.value }))
    setGalat((sebelumnya) => ({ ...sebelumnya, [kunci]: undefined }))
    setNotifikasi(null)
  }

  const siapkanData = () => {
    const dataForm = {
      ...nilai,
      kataKunci: nilai.kataKunci,
      // Kirim berkas asli (File) agar service menyimpannya ke IndexedDB.
      berkas: berkasBaru ?? undefined,
    }
    return dataForm
  }

  const simpanMetadata = async () => {
    const galatBaru = validasi(nilai)
    setGalat(galatBaru)
    if (Object.keys(galatBaru).length > 0) {
      setNotifikasi({
        jenis: 'galat',
        teks: 'Periksa kembali isian yang ditandai sebelum melanjutkan.',
      })
      return false
    }
    if (berkasBaru) {
      // Validasi ekstensi dan ukuran di UI saja. Backend asli WAJIB memeriksa
      // ekstensi dan tipe konten (MIME) berkas, bukan hanya nama file.
      const periksa = periksaBerkasPengaturan(berkasBaru, pengaturanAktif)
      if (!periksa.boleh) {
        setNotifikasi({ jenis: 'galat', teks: periksa.alasan })
        return false
      }
    }
    await perbaruiDokumenOpd(id, siapkanData(), {
      aktor: pengguna?.nama,
      opd: opd?.kunci,
    })
    return true
  }

  const simpanSaja = async () => {
    setSedangSimpan(true)
    setNotifikasi(null)
    try {
      const berhasil = await simpanMetadata()
      if (berhasil) {
        setNotifikasi({
          jenis: 'sukses',
          teks: 'Perubahan metadata dan berkas berhasil disimpan.',
        })
        setVersi((nilaiVersi) => nilaiVersi + 1)
      }
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
    } finally {
      setSedangSimpan(false)
    }
  }

  const ajukan = async () => {
    setSedangSimpan(true)
    setNotifikasi(null)
    try {
      const berhasil = await simpanMetadata()
      if (!berhasil) return
      if (perluPerbaikan) {
        await ajukanKembali(id, { aktor: pengguna?.nama, opd: opd?.kunci })
        navigate('/opd/dokumen-saya', {
          state: {
            pesan: `"${nilai.judul}" diajukan kembali dan menunggu pemeriksaan ulang.`,
          },
        })
      } else {
        await kirimDokumen(id, { aktor: pengguna?.nama })
        navigate('/opd/dokumen-saya', {
          state: {
            pesan: `"${nilai.judul}" sudah dikirim dan menunggu verifikasi.`,
          },
        })
      }
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
    } finally {
      setSedangSimpan(false)
    }
  }

  if (memuat) {
    return (
      <>
        <PageHeader label="Perlu Perbaikan" judul="Detail dokumen" />
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat detail dokumen…
        </div>
      </>
    )
  }

  if (galatMuat) {
    return (
      <>
        <PageHeader label="Perlu Perbaikan" judul="Detail dokumen" />
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Detail dokumen gagal dimuat. Coba muat ulang halaman.
        </div>
      </>
    )
  }

  if (!dokumen || !milikOpd) {
    return (
      <>
        <PageHeader
          label="Perlu Perbaikan"
          judul="Detail dokumen"
          aksi={
            <Link
              to="/opd/dokumen-saya"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
            >
              <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Kembali ke dokumen saya
            </Link>
          }
        />
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Dokumen tidak ditemukan"
            keterangan="Dokumen tidak tersedia atau bukan milik OPD Anda."
          />
        </div>
      </>
    )
  }

  const status = ambilStatus(dokumen.statusVerifikasi)
  const akses = ambilTingkatAkses(dokumen.tingkatAkses)
  const metaBerkas = metadataBerkasDokumen(dokumen)
  const namaBerkas = metaBerkas?.nama ?? `Dokumen ${dokumen.kode}`
  const tujuanKembali = perluPerbaikan
    ? { to: '/opd/perlu-perbaikan', label: 'Kembali ke perlu perbaikan' }
    : { to: '/opd/dokumen-saya', label: 'Kembali ke dokumen saya' }

  return (
    <>
      <PageHeader
        label={perluPerbaikan ? 'Perlu Perbaikan' : 'Dokumen Saya'}
        judul={dokumen.judul}
        keterangan={`${dokumen.kode} · ${dokumen.opdNama}`}
        aksi={
          <Link
            to={tujuanKembali.to}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
          >
            <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
            {tujuanKembali.label}
          </Link>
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

      {catatan.length > 0 && (
        <section
          aria-labelledby="catatan-perbaikan-opd"
          className="mb-4 rounded-card border-2 border-red-500/40 bg-red-500/5 p-5"
        >
          <h2
            id="catatan-perbaikan-opd"
            className="flex items-center gap-2 text-sm font-bold text-red-700 dark:text-red-300"
          >
            <CircleAlert className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Catatan perbaikan dari verifikator
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Baca catatan berikut, perbaiki metadata atau berkas, lalu ajukan kembali.
          </p>
          <ul className="mt-3 space-y-3">
            {catatan.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-line bg-surface p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-ink">{item.oleh}</p>
                  <p className="text-[11px] text-ink-muted">{formatWaktu(item.waktu)}</p>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink">
                  {item.isi}
                </p>
                <span
                  className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    item.status === 'terbuka'
                      ? 'bg-red-500/10 text-red-700 dark:text-red-300'
                      : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {item.status === 'terbuka' ? 'Perlu ditindaklanjuti' : 'Sudah diajukan kembali'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!bolehUbah && dokumen.statusVerifikasi !== 'draft' && (
        <p className="mb-4 rounded-xl border border-line bg-surface-muted/60 px-3 py-2 text-xs text-ink-muted">
          Dokumen berstatus {status?.label ?? dokumen.statusVerifikasi}. Dokumen
          hanya dapat diubah pada status Draft atau Perlu Perbaikan.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="rounded-card border border-line bg-surface p-5">
            <h2 className="text-sm font-bold text-ink">Informasi utama</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Bidang id="opd-judul" label="Judul kajian" wajib galat={galat.judul}>
                  <input
                    id="opd-judul"
                    type="text"
                    value={nilai?.judul ?? ''}
                    onChange={ubah('judul')}
                    disabled={!bolehUbah}
                    aria-invalid={Boolean(galat.judul)}
                    className={KELAS_INPUT}
                  />
                </Bidang>
              </div>

              <div className="sm:col-span-2">
                <p className={KELAS_LABEL}>OPD pemilik</p>
                <div className="flex items-center gap-3 rounded-xl border border-line bg-surface-muted/50 px-3.5 py-2.5">
                  <FileText className="size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
                  <span className="text-sm font-semibold text-ink">{dokumen.opdNama}</span>
                </div>
                <p className="mt-1.5 text-xs text-ink-muted">
                  OPD pemilik tidak dapat diubah.
                </p>
              </div>

              <Bidang id="opd-tahun" label="Tahun kajian" wajib galat={galat.tahun}>
                <select
                  id="opd-tahun"
                  value={nilai?.tahun ?? ''}
                  onChange={ubah('tahun')}
                  disabled={!bolehUbah}
                  aria-invalid={Boolean(galat.tahun)}
                  className={KELAS_INPUT}
                >
                  <option value="">Pilih tahun</option>
                  {[...new Set([nilai?.tahun, ...TAHUN_TERSEDIA.map(String)])]
                    .filter(Boolean)
                    .sort((a, b) => Number(b) - Number(a))
                    .map((tahun) => (
                      <option key={tahun} value={tahun}>
                        {tahun}
                      </option>
                    ))}
                </select>
              </Bidang>

              <Bidang id="opd-jenis" label="Jenis dokumen" wajib galat={galat.jenis}>
                <select
                  id="opd-jenis"
                  value={nilai?.jenis ?? ''}
                  onChange={ubah('jenis')}
                  disabled={!bolehUbah}
                  aria-invalid={Boolean(galat.jenis)}
                  className={KELAS_INPUT}
                >
                  <option value="">Pilih jenis</option>
                  {JENIS_DOKUMEN.filter(
                    (jenis) => jenis.aktif !== false || jenis.kunci === nilai?.jenis,
                  ).map((jenis) => (
                    <option key={jenis.kunci} value={jenis.kunci}>
                      {jenis.nama}
                    </option>
                  ))}
                </select>
              </Bidang>

              <Bidang id="opd-sektor" label="Sektor kajian" wajib galat={galat.sektor}>
                <select
                  id="opd-sektor"
                  value={nilai?.sektor ?? ''}
                  onChange={ubah('sektor')}
                  disabled={!bolehUbah}
                  aria-invalid={Boolean(galat.sektor)}
                  className={KELAS_INPUT}
                >
                  <option value="">Pilih sektor</option>
                  {SEKTOR.filter(
                    (sektor) => sektor.aktif !== false || sektor.kunci === nilai?.sektor,
                  ).map((sektor) => (
                    <option key={sektor.kunci} value={sektor.kunci}>
                      {sektor.nama}
                    </option>
                  ))}
                </select>
              </Bidang>

              <Bidang id="opd-subbidang" label="Subbidang">
                <input
                  id="opd-subbidang"
                  type="text"
                  value={nilai?.subbidang ?? ''}
                  onChange={ubah('subbidang')}
                  disabled={!bolehUbah}
                  className={KELAS_INPUT}
                />
              </Bidang>

              <Bidang id="opd-lokasi" label="Lokasi kajian" wajib galat={galat.lokasi}>
                <input
                  id="opd-lokasi"
                  type="text"
                  value={nilai?.lokasi ?? ''}
                  onChange={ubah('lokasi')}
                  disabled={!bolehUbah}
                  aria-invalid={Boolean(galat.lokasi)}
                  className={KELAS_INPUT}
                />
              </Bidang>

              <Bidang id="opd-penyusun" label="Penyusun atau tim">
                <input
                  id="opd-penyusun"
                  type="text"
                  value={nilai?.penyusun ?? ''}
                  onChange={ubah('penyusun')}
                  disabled={!bolehUbah}
                  className={KELAS_INPUT}
                />
              </Bidang>
            </div>
          </section>

          <section className="rounded-card border border-line bg-surface p-5">
            <h2 className="text-sm font-bold text-ink">Isi dan pencarian</h2>
            <div className="mt-4 grid gap-4">
              <Bidang id="opd-ringkasan" label="Ringkasan" wajib galat={galat.ringkasan}>
                <textarea
                  id="opd-ringkasan"
                  rows={4}
                  value={nilai?.ringkasan ?? ''}
                  onChange={ubah('ringkasan')}
                  disabled={!bolehUbah}
                  aria-invalid={Boolean(galat.ringkasan)}
                  className={KELAS_INPUT}
                />
              </Bidang>

              <Bidang
                id="opd-kataKunci"
                label="Kata kunci"
                wajib
                galat={galat.kataKunci}
                keterangan="Pisahkan dengan koma. Contoh: UMKM, digitalisasi, pasar."
              >
                <input
                  id="opd-kataKunci"
                  type="text"
                  value={nilai?.kataKunci ?? ''}
                  onChange={ubah('kataKunci')}
                  disabled={!bolehUbah}
                  aria-invalid={Boolean(galat.kataKunci)}
                  className={KELAS_INPUT}
                />
              </Bidang>

              <Bidang id="opd-sumber" label="Sumber dokumen" wajib galat={galat.sumber}>
                <input
                  id="opd-sumber"
                  type="text"
                  value={nilai?.sumber ?? ''}
                  onChange={ubah('sumber')}
                  disabled={!bolehUbah}
                  aria-invalid={Boolean(galat.sumber)}
                  className={KELAS_INPUT}
                />
              </Bidang>
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-card border border-line bg-surface p-5">
            <h2 className="text-sm font-bold text-ink">Status pengajuan</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <VerifikasiBadge status={dokumen.statusVerifikasi} />
              <PublikasiBadge status={dokumen.statusPublikasi} />
            </div>
            {status?.keterangan && (
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                {status.keterangan}
              </p>
            )}
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Verifikator</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {dokumen.verifikator ?? 'Belum ditugaskan'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Diajukan</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {formatTanggal(dokumen.tanggalDiajukan ?? dokumen.tanggalUnggah)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Diperbarui</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {formatWaktu(riwayat[0]?.waktu ?? dokumen.tanggalUnggah)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-card border border-line bg-surface p-5">
            <h2 className="text-sm font-bold text-ink">Berkas dan akses</h2>
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Berkas saat ini
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">{namaBerkas}</p>
                <p className="text-xs text-ink-muted">
                  {labelFormatBerkas(metaBerkas)} · {ukuranBerkas(metaBerkas?.ukuran)}
                  {metaBerkas?.contoh ? ' · berkas contoh' : ''}
                </p>
              </div>

              <AksiBerkas
                jenis="dokumen"
                sumber={dokumen}
                pengguna={pengguna}
                ukuran="kecil"
                tampilkanKeterangan
                onPesan={(pesan) =>
                  setNotifikasi({
                    jenis: pesan?.jenis === 'galat' ? 'galat' : 'sukses',
                    teks: pesan?.teks ?? '',
                  })
                }
              />

              {bolehUbah && (
                <UnggahBerkas
                  label="Unggah ulang berkas"
                  keterangan={`Opsional. Pilih berkas baru jika file perlu diganti. Format ${terimaBerkas(pengaturanAktif).replaceAll(',', ', ')}. Ukuran maksimal ${pengaturanAktif.ukuranMaksMB} MB.`}
                  terima={terimaBerkas(pengaturanAktif)}
                  ukuranMaksMB={pengaturanAktif.ukuranMaksMB}
                  berkas={berkasBaru}
                  onPilih={(berkas) => {
                    setBerkasBaru(berkas)
                    setNotifikasi(null)
                  }}
                  onHapus={() => setBerkasBaru(null)}
                />
              )}

              <Bidang id="opd-tingkatAkses" label="Status akses" wajib galat={galat.tingkatAkses}>
                <select
                  id="opd-tingkatAkses"
                  value={nilai?.tingkatAkses ?? ''}
                  onChange={ubah('tingkatAkses')}
                  disabled={!bolehUbah}
                  aria-invalid={Boolean(galat.tingkatAkses)}
                  className={KELAS_INPUT}
                >
                  <option value="">Pilih status akses</option>
                  {TINGKAT_AKSES.map((item) => (
                    <option key={item.kunci} value={item.kunci}>
                      {item.nama}
                    </option>
                  ))}
                </select>
              </Bidang>
              {akses?.keterangan && !bolehUbah && (
                <p className="text-xs leading-relaxed text-ink-muted">{akses.keterangan}</p>
              )}

              <KotakCentang
                label="Izinkan unduh"
                keterangan="File boleh diunduh pengguna yang berhak."
                dicentang={Boolean(nilai?.izinUnduh)}
                onUbah={(dicentang) => {
                  setNilai((sebelumnya) => ({ ...sebelumnya, izinUnduh: dicentang }))
                  setNotifikasi(null)
                }}
                disabled={!bolehUbah}
              />
            </div>
          </section>

          {bolehUbah && (
            <section className="rounded-card border border-line bg-surface p-5">
              <h2 className="text-sm font-bold text-ink">
                {perluPerbaikan ? 'Ajukan kembali' : 'Simpan atau kirim'}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {perluPerbaikan
                  ? 'Perubahan akan disimpan, lalu dokumen masuk antrean pemeriksaan ulang dengan status Diajukan Kembali.'
                  : 'Simpan sebagai draft atau kirim ke antrean verifikasi.'}
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <Button Ikon={Send} onClick={ajukan} disabled={sedangSimpan}>
                  {sedangSimpan
                    ? 'Memproses…'
                    : perluPerbaikan
                      ? 'Ajukan Kembali'
                      : 'Kirim untuk verifikasi'}
                </Button>
                <Button
                  varian="kedua"
                  Ikon={Save}
                  onClick={simpanSaja}
                  disabled={sedangSimpan}
                >
                  {sedangSimpan ? 'Menyimpan…' : 'Simpan perubahan'}
                </Button>
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  )
}
