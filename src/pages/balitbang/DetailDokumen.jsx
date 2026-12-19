import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  CircleAlert,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileText,
  Globe,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import ConfirmModal from '../../components/ui/ConfirmModal'
import Modal from '../../components/ui/Modal'
import PesanKosong from '../../components/ui/PesanKosong'
import PublikasiBadge from '../../components/ui/PublikasiBadge'
import VerifikasiBadge from '../../components/ui/VerifikasiBadge'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { ambilAksi } from '../../constants/aktivitas'
import { PERAN_PERSETUJUAN } from '../../constants/peran'
import { CATATAN_CEPAT } from '../../constants/catatanPerbaikan'
import { ambilJenisDokumen } from '../../constants/jenisDokumen'
import { ambilSektor } from '../../constants/sektor'
import { ambilTingkatAkses } from '../../constants/tingkatAkses'
import { ambilStatus } from '../../constants/statusDokumen'
import { detailDokumen } from '../../services/dokumenService'
import { daftarPengguna } from '../../services/penggunaService'
import {
  STATUS_BOLEH_MULAI,
  catatanPerbaikanDokumen,
  checklistDokumen,
  kembalikanUntukPerbaikan,
  mulaiPemeriksaan,
  rekomendasikanLolos,
  riwayatStatusDokumen,
  simpanHasilChecklist,
  tugaskanVerifikator,
} from '../../services/verifikasiService'
import {
  kembalikanDariPersetujuan,
  keluarkanDariArsip,
  publikasikanDokumen,
  setujuiPublikasi,
} from '../../services/persetujuanService'
import { formatTanggal, formatWaktu } from '../../utils/tanggal'
import { cekLihatDokumen, cekUnduhDokumen } from '../../utils/aksesDokumen'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

const TEKS_HASIL = {
  lulus: 'Lulus',
  gagal: 'Belum lulus',
  null: 'Belum diperiksa',
}

function Bagian({ judul, id, children, className = '' }) {
  return (
    <section
      id={id}
      aria-labelledby={id}
      className={`rounded-card border border-line bg-surface p-5 ${className}`}
    >
      <h2 id={id} className="text-sm font-bold text-ink">
        {judul}
      </h2>
      {children}
    </section>
  )
}

function TautanKembali({ peran, statusVerifikasi }) {
  let tujuan
  if (peran === 'verifikator') {
    tujuan = { to: '/verifikator/tugas-saya', label: 'Kembali ke tugas saya' }
  } else if (statusVerifikasi === 'menunggu_persetujuan') {
    tujuan = {
      to: '/balitbang/menunggu-persetujuan',
      label: 'Kembali ke menunggu persetujuan',
    }
  } else if (statusVerifikasi === 'terverifikasi') {
    tujuan = {
      to: '/balitbang/terverifikasi',
      label: 'Kembali ke dokumen terverifikasi',
    }
  } else {
    tujuan = { to: '/balitbang/dokumen-masuk', label: 'Kembali ke dokumen masuk' }
  }

  return (
    <Link
      to={tujuan.to}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
    >
      <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
      {tujuan.label}
    </Link>
  )
}

function IkonHasil({ hasil }) {
  if (hasil === 'lulus') {
    return (
      <CheckCircle2
        className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    )
  }
  if (hasil === 'gagal') {
    return (
      <XCircle
        className="size-4 shrink-0 text-red-600 dark:text-red-400"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    )
  }
  return (
    <Circle
      className="size-4 shrink-0 text-ink-muted/60"
      strokeWidth={1.75}
      aria-hidden="true"
    />
  )
}

export default function DetailDokumen() {
  const { id } = useParams()
  const { pengguna } = useAuth()
  const peran = pengguna?.peran

  const [versi, setVersi] = useState(0)
  const [notifikasi, setNotifikasi] = useState(null)
  const [sedangProses, setSedangProses] = useState(false)

  const [butirEdit, setButirEdit] = useState(null)
  const [pilihanVerifikator, setPilihanVerifikator] = useState('')

  const [modalKembalikan, setModalKembalikan] = useState(false)
  const [catatanCepat, setCatatanCepat] = useState([])
  const [catatanBebas, setCatatanBebas] = useState('')
  const [galatCatatan, setGalatCatatan] = useState('')

  const [konfirmasi, setKonfirmasi] = useState(null)
  const [modalKembalikanAdmin, setModalKembalikanAdmin] = useState(false)
  const [catatanAdmin, setCatatanAdmin] = useState('')
  const [galatAdmin, setGalatAdmin] = useState('')

  const [modalKeluarkan, setModalKeluarkan] = useState(false)
  const [alasanKeluarkan, setAlasanKeluarkan] = useState('')

  const { data, memuat, galat } = useMuatData(async () => {
    const dokumen = await detailDokumen(id)
    if (!dokumen) return null
    const [riwayat, checklist, catatanPerbaikan, daftarVerifikator] =
      await Promise.all([
        riwayatStatusDokumen(id),
        checklistDokumen(id),
        catatanPerbaikanDokumen(id),
        peran === 'admin_balitbang'
          ? daftarPengguna({ peran: 'verifikator', aktif: true })
          : Promise.resolve([]),
      ])
    return {
      dokumen,
      riwayat,
      checklist,
      catatanPerbaikan,
      daftarVerifikator,
    }
  }, [id, versi, peran])

  useEffect(() => {
    if (!data) return
    if (peran === 'admin_balitbang') {
      setPilihanVerifikator(data.dokumen.verifikator ?? '')
    }
    const emailPengguna = String(pengguna?.email ?? '').toLowerCase()
    const ditugaskanKeSaya = data.dokumen.verifikatorId
      ? String(data.dokumen.verifikatorId).toLowerCase() === emailPengguna
      : data.dokumen.verifikator === pengguna?.nama
    if (
      peran === 'verifikator' &&
      data.dokumen.statusVerifikasi === 'dalam_pemeriksaan' &&
      ditugaskanKeSaya &&
      data.checklist
    ) {
      setButirEdit(
        data.checklist.butir.map((butir) => ({
          id: butir.id,
          hasil: butir.hasil,
          catatan: butir.catatan ?? '',
        })),
      )
    } else {
      setButirEdit(null)
    }
  }, [data, peran, pengguna?.nama, pengguna?.email])

  const dokumen = data?.dokumen
  const riwayat = data?.riwayat ?? []
  const checklist = data?.checklist
  const catatanPerbaikan = data?.catatanPerbaikan ?? []
  const daftarVerifikator = data?.daftarVerifikator ?? []

  const izinLihat = cekLihatDokumen(dokumen)
  const izinUnduh = cekUnduhDokumen(dokumen)

  const bukaPratinjau = () => {
    if (!izinLihat.boleh) {
      setNotifikasi({ jenis: 'galat', teks: izinLihat.alasan })
      return
    }
    setNotifikasi({
      jenis: 'info',
      teks: 'Pratinjau PDF belum tersedia di tahap prototipe. Data contoh hanya menyimpan metadata.',
    })
  }

  const unduh = () => {
    if (!izinUnduh.boleh) {
      setNotifikasi({ jenis: 'galat', teks: izinUnduh.alasan })
      return
    }
    setNotifikasi({
      jenis: 'info',
      teks: 'Hak unduh tersedia untuk dokumen ini. Berkas contoh belum tersedia di tahap prototipe.',
    })
  }

  const ubahButir = (butirId, perubahan) => {
    setButirEdit((sebelumnya) =>
      (sebelumnya ?? []).map((butir) =>
        butir.id === butirId ? { ...butir, ...perubahan } : butir,
      ),
    )
  }

  const jalankanAksi = async (aksi, pesanSukses) => {
    setSedangProses(true)
    try {
      await aksi()
      setNotifikasi({ jenis: 'sukses', teks: pesanSukses })
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
    } finally {
      setSedangProses(false)
    }
  }

  const mulai = () =>
    jalankanAksi(
      () => mulaiPemeriksaan(id, { aktor: pengguna?.nama }),
      'Pemeriksaan dimulai. Status dokumen menjadi Dalam Pemeriksaan.',
    )

  const simpanChecklist = async () => {
    if (!butirEdit) return
    await simpanHasilChecklist(id, butirEdit, { aktor: pengguna?.nama })
  }

  const tombolSimpanChecklist = () =>
    jalankanAksi(simpanChecklist, 'Hasil checklist berhasil disimpan.')

  const rekomendasikan = () =>
    jalankanAksi(
      async () => {
        await simpanChecklist()
        await rekomendasikanLolos(id, { aktor: pengguna?.nama })
      },
      'Rekomendasi lolos dikirim. Status dokumen menjadi Menunggu Persetujuan.',
    )

  const bukaModalKembalikan = () => {
    setCatatanCepat([])
    setCatatanBebas('')
    setGalatCatatan('')
    setModalKembalikan(true)
  }

  const kirimPerbaikan = async () => {
    const catatan = [...catatanCepat, catatanBebas.trim()]
      .filter(Boolean)
      .join('\n')
    if (!catatan) {
      setGalatCatatan('Catatan perbaikan wajib diisi. Pilih catatan cepat atau tulis catatan.')
      return
    }
    setGalatCatatan('')
    setSedangProses(true)
    try {
      if (butirEdit) {
        await simpanHasilChecklist(id, butirEdit, { aktor: pengguna?.nama })
      }
      await kembalikanUntukPerbaikan(id, {
        aktor: pengguna?.nama,
        catatan,
      })
      setModalKembalikan(false)
      setNotifikasi({
        jenis: 'sukses',
        teks: 'Dokumen dikembalikan ke OPD. Status dokumen menjadi Perlu Perbaikan.',
      })
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
      setModalKembalikan(false)
    } finally {
      setSedangProses(false)
    }
  }

  const jalankanPersetujuan = async (jenis) => {
    setSedangProses(true)
    try {
      if (jenis === 'setujui') {
        await setujuiPublikasi(id, {
          aktor: pengguna?.nama,
          peran: pengguna?.peran,
          opd: pengguna?.opd,
        })
        setNotifikasi({
          jenis: 'sukses',
          teks: 'Dokumen disetujui dan langsung dipublikasikan. Dokumen tersedia di repository sesuai hak akses.',
        })
      } else {
        await publikasikanDokumen(id, {
          aktor: pengguna?.nama,
          peran: pengguna?.peran,
          opd: pengguna?.opd,
        })
        setNotifikasi({
          jenis: 'sukses',
          teks: 'Dokumen dipublikasikan dan tersedia di repository sesuai hak akses.',
        })
      }
      setKonfirmasi(null)
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
      setKonfirmasi(null)
    } finally {
      setSedangProses(false)
    }
  }

  const bukaKembalikanAdmin = () => {
    setCatatanAdmin('')
    setGalatAdmin('')
    setModalKembalikanAdmin(true)
  }

  const kirimKembalikanAdmin = async () => {
    const isi = catatanAdmin.trim()
    if (!isi) {
      setGalatAdmin('Catatan perbaikan wajib diisi.')
      return
    }
    setGalatAdmin('')
    setSedangProses(true)
    try {
      await kembalikanDariPersetujuan(id, {
        aktor: pengguna?.nama,
        peran: pengguna?.peran,
        opd: pengguna?.opd,
        catatan: isi,
      })
      setModalKembalikanAdmin(false)
      setNotifikasi({
        jenis: 'sukses',
        teks: 'Dokumen dikembalikan ke OPD. Status dokumen menjadi Perlu Perbaikan.',
      })
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
      setModalKembalikanAdmin(false)
    } finally {
      setSedangProses(false)
    }
  }

  const bukaKeluarkan = () => {
    setAlasanKeluarkan('')
    setModalKeluarkan(true)
  }

  const jalankanKeluarkan = async () => {
    setSedangProses(true)
    try {
      const hasil = await keluarkanDariArsip(id, {
        aktor: pengguna?.nama,
        peran: pengguna?.peran,
        opd: pengguna?.opd ?? null,
        alasan: alasanKeluarkan,
      })
      const labelStatus =
        ambilStatus(hasil.statusDipulihkan)?.label ?? hasil.statusDipulihkan
      setNotifikasi({
        jenis: 'sukses',
        teks: hasil.fallback
          ? 'Status sebelumnya tidak dapat ditentukan. Dokumen dikembalikan ke Terverifikasi (belum dipublikasikan).'
          : `Dokumen dikeluarkan dari arsip dan dikembalikan ke status ${labelStatus}${
              hasil.statusPublikasiDipulihkan === 'dipublikasikan'
                ? ' serta tampil kembali di repository sesuai hak akses.'
                : ' (belum dipublikasikan).'
            }`,
      })
      setModalKeluarkan(false)
      setAlasanKeluarkan('')
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
      setModalKeluarkan(false)
    } finally {
      setSedangProses(false)
    }
  }

  const simpanPenugasan = async () => {
    if (!pilihanVerifikator) {
      setNotifikasi({ jenis: 'galat', teks: 'Verifikator wajib dipilih.' })
      return
    }
    setSedangProses(true)
    try {
      await tugaskanVerifikator(id, pilihanVerifikator, {
        aktor: pengguna?.nama ?? 'Admin Balitbang',
      })
      setNotifikasi({
        jenis: 'sukses',
        teks: `Dokumen ditugaskan kepada ${pilihanVerifikator}.`,
      })
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
    } finally {
      setSedangProses(false)
    }
  }

  if (memuat) {
    return (
      <>
        <PageHeader
          label={peran === 'verifikator' ? 'Tugas Saya' : 'Dokumen Masuk'}
          judul="Detail dokumen"
        />
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat detail dokumen…
        </div>
      </>
    )
  }

  if (galat) {
    return (
      <>
        <PageHeader
          label={peran === 'verifikator' ? 'Tugas Saya' : 'Dokumen Masuk'}
          judul="Detail dokumen"
        />
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Detail dokumen gagal dimuat. Coba muat ulang halaman.
        </div>
      </>
    )
  }

  if (!dokumen) {
    return (
      <>
        <PageHeader
          label={peran === 'verifikator' ? 'Tugas Saya' : 'Dokumen Masuk'}
          judul="Detail dokumen"
          aksi={<TautanKembali peran={peran} />}
        />
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Dokumen tidak ditemukan"
            keterangan="Alamat dokumen mungkin salah atau dokumen sudah tidak tersedia."
          />
        </div>
      </>
    )
  }

  const status = ambilStatus(dokumen.statusVerifikasi)
  const akses = ambilTingkatAkses(dokumen.tingkatAkses)
  const labelHalaman =
    peran === 'verifikator'
      ? 'Tugas Saya'
      : dokumen.statusVerifikasi === 'menunggu_persetujuan'
        ? 'Menunggu Persetujuan'
        : dokumen.statusVerifikasi === 'terverifikasi'
          ? 'Dokumen Terverifikasi'
          : 'Dokumen Masuk'
  const namaBerkas =
    dokumen.berkas?.nama ?? `Dokumen ${dokumen.kode} (berkas contoh)`

  const assigned =
    peran === 'verifikator' &&
    (dokumen.verifikatorId
      ? String(dokumen.verifikatorId).toLowerCase() ===
        String(pengguna?.email ?? '').toLowerCase()
      : dokumen.verifikator === pengguna?.nama)
  const bolehMulai =
    assigned &&
    STATUS_BOLEH_MULAI.includes(dokumen.statusVerifikasi) &&
    Boolean(dokumen.verifikator)
  const sedangDiperiksa =
    assigned && dokumen.statusVerifikasi === 'dalam_pemeriksaan' && Boolean(butirEdit)

  const butirTampil = checklist?.butir?.length
    ? checklist.butir.map((butir) => {
        const edit = butirEdit?.find((item) => item.id === butir.id)
        return edit ? { ...butir, ...edit } : butir
      })
    : []
  const butirWajib = butirTampil.filter((butir) => butir.wajib)
  const wajibLulus = butirWajib.filter((butir) => butir.hasil === 'lulus').length
  const wajibTotal = checklist?.wajibTotal ?? butirWajib.length
  const semuaWajibLulus = butirWajib.length > 0 && wajibLulus === butirWajib.length
  const sisaWajib = butirWajib.length - wajibLulus

  const warnaNotifikasi =
    notifikasi?.jenis === 'galat'
      ? 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
      : notifikasi?.jenis === 'sukses'
        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
        : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'

  return (
    <>
      <PageHeader
        label={labelHalaman}
        judul={dokumen.judul}
        keterangan={`${dokumen.kode} · ${dokumen.opdNama}`}
        aksi={
          <TautanKembali
            peran={peran}
            statusVerifikasi={dokumen.statusVerifikasi}
          />
        }
      />

      {notifikasi?.teks && (
        <div
          role={notifikasi.jenis === 'galat' ? 'alert' : 'status'}
          className={`mb-4 flex items-start gap-2 rounded-xl border p-3 text-xs font-semibold ${warnaNotifikasi}`}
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

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Bagian judul="Informasi dokumen" id="informasi-dokumen">
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              {[
                ['OPD pemilik', dokumen.opdNama],
                ['Tahun kajian', dokumen.tahun],
                ['Jenis dokumen', ambilJenisDokumen(dokumen.jenis)?.nama ?? '—'],
                ['Sektor', ambilSektor(dokumen.sektor)?.nama ?? '—'],
                ['Subbidang', dokumen.subbidang || '—'],
                ['Lokasi kajian', dokumen.lokasi || '—'],
                ['Penyusun atau tim', dokumen.penyusun || '—'],
                ['Sumber dokumen', dokumen.sumber || '—'],
                ['Pengunggah', dokumen.pengunggah || '—'],
                ['Tanggal unggah', formatTanggal(dokumen.tanggalUnggah)],
              ].map(([label, isi]) => (
                <div key={label}>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    {label}
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">{isi}</dd>
                </div>
              ))}
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Kata kunci
                </dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {(dokumen.kataKunci ?? []).length ? (
                    dokumen.kataKunci.map((kata) => (
                      <span
                        key={kata}
                        className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink"
                      >
                        {kata}
                      </span>
                    ))
                  ) : (
                    <span className="text-ink-muted">—</span>
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-line pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                Ringkasan
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">
                {dokumen.ringkasan || '—'}
              </p>
            </div>
          </Bagian>

          <Bagian judul="Pratinjau dokumen" id="pratinjau-dokumen">
            <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface-muted/40 px-4 py-10 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent">
                <FileText className="size-5" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">{namaBerkas}</p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
                Pratinjau PDF tampil di sini saat backend tersedia. Data contoh
                hanya menyimpan metadata.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button
                varian="kedua"
                Ikon={ExternalLink}
                onClick={bukaPratinjau}
                disabled={!izinLihat.boleh}
                title={izinLihat.boleh ? 'Buka dokumen' : izinLihat.alasan}
              >
                Buka dokumen
              </Button>
              <Button
                Ikon={Download}
                onClick={unduh}
                disabled={!izinUnduh.boleh}
                title={izinUnduh.boleh ? 'Unduh dokumen' : izinUnduh.alasan}
              >
                Unduh
              </Button>
            </div>
            {!izinLihat.boleh && (
              <p className="mt-2 text-xs text-ink-muted">{izinLihat.alasan}</p>
            )}
            {izinLihat.boleh && !izinUnduh.boleh && (
              <p className="mt-2 text-xs text-ink-muted">{izinUnduh.alasan}</p>
            )}
          </Bagian>

          <Bagian judul="Pemeriksaan" id="pemeriksaan-dokumen">
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-blue-500/25 bg-blue-500/5 p-3 text-xs leading-relaxed text-ink-muted">
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-blue-400" strokeWidth={1.75} aria-hidden="true" />
              <p>
                Checklist ini adalah <strong className="font-semibold text-ink">pemeriksaan administratif</strong>,
                bukan penilaian ilmiah metodologi penelitian. Verifikator tidak
                mengubah substansi penelitian milik OPD.
              </p>
            </div>

            {peran === 'verifikator' && !assigned && (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-semibold text-amber-700 dark:text-amber-300">
                {dokumen.verifikator
                  ? `Dokumen ini ditugaskan kepada ${dokumen.verifikator}. Anda tidak dapat memeriksanya.`
                  : 'Dokumen ini belum ditugaskan kepada Anda. Hanya verifikator yang ditugaskan yang dapat memeriksa.'}
              </div>
            )}

            {bolehMulai && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-muted/40 p-4">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Dokumen siap diperiksa
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    Mulai pemeriksaan untuk mengisi checklist dan memberi keputusan.
                  </p>
                </div>
                <Button
                  Ikon={ClipboardCheck}
                  onClick={mulai}
                  disabled={sedangProses}
                >
                  {sedangProses ? 'Memproses…' : 'Mulai Pemeriksaan'}
                </Button>
              </div>
            )}

            {assigned &&
              !bolehMulai &&
              dokumen.statusVerifikasi !== 'dalam_pemeriksaan' && (
                <p className="mt-3 rounded-xl border border-line bg-surface-muted/40 p-3 text-xs leading-relaxed text-ink-muted">
                  {dokumen.statusVerifikasi === 'perlu_perbaikan' &&
                    'Dokumen sudah dikembalikan kepada OPD dan menunggu perbaikan.'}
                  {dokumen.statusVerifikasi === 'menunggu_persetujuan' &&
                    'Rekomendasi lolos sudah dikirim. Dokumen menunggu persetujuan Admin Balitbang.'}
                  {!['perlu_perbaikan', 'menunggu_persetujuan'].includes(
                    dokumen.statusVerifikasi,
                  ) &&
                    'Checklist hanya dapat diubah saat dokumen berstatus Dalam Pemeriksaan.'}
                </p>
              )}

            {checklist && (
              <>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5">
                  <p className="text-xs font-semibold text-ink">
                    Butir wajib lulus:{' '}
                    <span className={semuaWajibLulus ? 'text-emerald-600 dark:text-emerald-400' : 'text-accent'}>
                      {wajibLulus} dari {wajibTotal}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {!checklist.sudahDiperiksa && !butirEdit && (
                      <span className="rounded-full bg-slate-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                        Belum diperiksa
                      </span>
                    )}
                    {semuaWajibLulus && (
                      <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                        Wajib lengkap
                      </span>
                    )}
                  </div>
                </div>

                <ul className="mt-4 space-y-2">
                  {butirTampil.map((butir) => {
                    const nilaiEdit = butirEdit?.find((item) => item.id === butir.id)
                    const hasilButir = butirEdit ? nilaiEdit?.hasil ?? null : butir.hasil
                    return (
                      <li
                        key={butir.id}
                        className="rounded-xl border border-line p-3"
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5">
                            <IkonHasil hasil={hasilButir} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold text-ink">
                                {butir.nama}
                              </p>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                  butir.wajib
                                    ? 'bg-accent/10 text-accent'
                                    : 'bg-surface-muted text-ink-muted'
                                }`}
                              >
                                {butir.wajib ? 'Wajib' : 'Opsional'}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                              {butir.keterangan}
                            </p>

                            {butirEdit ? (
                              <div className="mt-3 space-y-2">
                                <div
                                  role="radiogroup"
                                  aria-label={`Hasil ${butir.nama}`}
                                  className="flex flex-wrap gap-2"
                                >
                                  {[
                                    { nilai: 'lulus', label: 'Lulus' },
                                    { nilai: 'gagal', label: 'Tidak lulus' },
                                  ].map((opsi) => (
                                    <label
                                      key={opsi.nilai}
                                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                                        hasilButir === opsi.nilai
                                          ? opsi.nilai === 'lulus'
                                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                            : 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300'
                                          : 'border-line text-ink-muted hover:bg-surface-muted'
                                      }`}
                                    >
                                      <input
                                        type="radio"
                                        name={`hasil-${butir.id}`}
                                        value={opsi.nilai}
                                        checked={hasilButir === opsi.nilai}
                                        onChange={() =>
                                          ubahButir(butir.id, { hasil: opsi.nilai })
                                        }
                                        className="size-3.5 accent-accent"
                                      />
                                      {opsi.label}
                                    </label>
                                  ))}
                                </div>
                                <input
                                  type="text"
                                  value={nilaiEdit?.catatan ?? ''}
                                  onChange={(event) =>
                                    ubahButir(butir.id, { catatan: event.target.value })
                                  }
                                  maxLength={300}
                                  aria-label={`Catatan singkat untuk ${butir.nama}`}
                                  placeholder="Catatan singkat untuk butir ini (opsional)"
                                  className={KELAS_INPUT}
                                />
                              </div>
                            ) : (
                              <>
                                <p className="mt-1 text-[11px] font-semibold text-ink-muted">
                                  {TEKS_HASIL[String(hasilButir)] ?? 'Belum diperiksa'}
                                </p>
                                {butir.catatan && (
                                  <p className="mt-1 text-xs text-ink">
                                    Catatan: {butir.catatan}
                                  </p>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>

                {sedangDiperiksa && (
                  <div className="mt-4 rounded-xl border border-line bg-surface-muted/30 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink">
                          Keputusan pemeriksaan
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                          {semuaWajibLulus
                            ? 'Semua butir wajib sudah lulus. Anda dapat merekomendasikan lolos atau mengembalikan dokumen untuk perbaikan.'
                            : `Rekomendasi lolos belum tersedia. Masih ada ${sisaWajib} butir wajib yang belum lulus.`}
                        </p>
                      </div>
                      <Button
                        varian="halus"
                        ukuran="kecil"
                        onClick={tombolSimpanChecklist}
                        disabled={sedangProses}
                      >
                        {sedangProses ? 'Memproses…' : 'Simpan checklist'}
                      </Button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        Ikon={Send}
                        onClick={rekomendasikan}
                        disabled={sedangProses || !semuaWajibLulus}
                        title={
                          semuaWajibLulus
                            ? 'Rekomendasikan dokumen lolos ke tahap persetujuan'
                            : 'Semua butir wajib harus lulus sebelum rekomendasi lolos dapat diberikan.'
                        }
                      >
                        Rekomendasikan Lolos
                      </Button>
                      <Button
                        varian="kedua"
                        Ikon={RotateCcw}
                        onClick={bukaModalKembalikan}
                        disabled={sedangProses}
                      >
                        Kembalikan untuk Perbaikan
                      </Button>
                    </div>
                    {!semuaWajibLulus && (
                      <p className="mt-2 text-xs text-ink-muted">
                        Tombol Rekomendasikan Lolos nonaktif sampai semua butir
                        wajib lulus.
                      </p>
                    )}
                  </div>
                )}
              </>
            )}

            {catatanPerbaikan.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                  Catatan perbaikan
                </p>
                <ul className="mt-2 space-y-2">
                  {catatanPerbaikan.map((catatan) => (
                    <li
                      key={catatan.id}
                      className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                          {catatan.oleh}
                        </span>
                        <span className="text-[11px] text-ink-muted">
                          {formatWaktu(catatan.waktu)}
                        </span>
                      </div>
                      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink">
                        {catatan.isi}
                      </p>
                      <span
                        className={`mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          catatan.status === 'terbuka'
                            ? 'bg-amber-500/15 text-amber-800 dark:text-amber-200'
                            : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {catatan.status === 'terbuka' ? 'Menunggu perbaikan OPD' : 'Sudah ditindaklanjuti'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {dokumen.catatanVerifikasi && catatanPerbaikan.length === 0 && (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-amber-700 dark:text-amber-300">
                  Catatan verifikator
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink">
                  {dokumen.catatanVerifikasi}
                </p>
              </div>
            )}
          </Bagian>
        </div>

        <div className="space-y-4">
          <Bagian judul="Status dokumen" id="status-dokumen">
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
                <dt className="text-xs text-ink-muted">Tanggal pengajuan</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {formatTanggal(dokumen.tanggalDiajukan ?? dokumen.tanggalUnggah)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Verifikator</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {dokumen.verifikator ?? 'Belum ditugaskan'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Diperbarui</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {formatWaktu(riwayat[0]?.waktu ?? dokumen.tanggalUnggah)}
                </dd>
              </div>
            </dl>
          </Bagian>

          {PERAN_PERSETUJUAN.includes(peran) &&
            ['menunggu_persetujuan', 'terverifikasi'].includes(
              dokumen.statusVerifikasi,
            ) && (
              <Bagian judul="Persetujuan publikasi" id="persetujuan-publikasi">
                {dokumen.statusVerifikasi === 'menunggu_persetujuan' && (
                  <>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                      Verifikator sudah merekomendasikan dokumen ini lolos.
                      Periksa hasil pemeriksaan, lalu setujui publikasi atau
                      kembalikan untuk perbaikan.
                    </p>
                    <dl className="mt-3 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-ink-muted">Butir wajib lulus</dt>
                        <dd className="font-semibold text-emerald-700 dark:text-emerald-300">
                          {wajibLulus} dari {wajibTotal}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-ink-muted">Verifikator</dt>
                        <dd className="text-right font-semibold text-ink">
                          {dokumen.verifikator ?? '—'}
                        </dd>
                      </div>
                    </dl>
                    <Button
                      className="mt-4 w-full"
                      Ikon={CheckCircle2}
                      onClick={() => setKonfirmasi('setujui')}
                      disabled={sedangProses}
                    >
                      Setujui Publikasi
                    </Button>
                    <Button
                      varian="kedua"
                      className="mt-2 w-full"
                      Ikon={RotateCcw}
                      onClick={bukaKembalikanAdmin}
                      disabled={sedangProses}
                    >
                      Kembalikan untuk Perbaikan
                    </Button>
                    <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">
                      Persetujuan mengubah status verifikasi menjadi
                      Terverifikasi dan langsung menayangkan dokumen ke
                      repository sesuai hak akses.
                    </p>
                  </>
                )}

                {dokumen.statusVerifikasi === 'terverifikasi' &&
                  dokumen.statusPublikasi === 'belum_dipublikasikan' && (
                    <>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                        Dokumen sudah terverifikasi. Publikasikan agar tampil di
                        repository sesuai hak akses.
                      </p>
                      <p className="mt-2 rounded-xl border border-line bg-surface-muted/40 p-2.5 text-xs text-ink">
                        Status akses: <strong className="font-semibold">{akses?.nama ?? '—'}</strong>
                        {!dokumen.izinUnduh && ' · unduhan tidak diizinkan'}
                      </p>
                      <Button
                        className="mt-4 w-full"
                        Ikon={Globe}
                        onClick={() => setKonfirmasi('publikasi')}
                        disabled={sedangProses}
                      >
                        Publikasikan
                      </Button>
                    </>
                  )}

                {dokumen.statusVerifikasi === 'terverifikasi' &&
                  dokumen.statusPublikasi === 'dipublikasikan' && (
                    <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs leading-relaxed text-emerald-700 dark:text-emerald-300">
                      <p className="font-semibold">Dokumen sudah dipublikasikan.</p>
                      <p className="mt-0.5">
                        Tersedia di repository sesuai status akses
                        {akses?.nama ? `: ${akses.nama}` : ''}.
                        {dokumen.tanggalPublikasi
                          ? ` Dipublikasikan ${formatWaktu(dokumen.tanggalPublikasi)}.`
                          : ''}
                      </p>
                    </div>
                  )}
              </Bagian>
            )}

          {PERAN_PERSETUJUAN.includes(peran) &&
            dokumen.statusVerifikasi === 'diarsipkan' && (
              <Bagian judul="Dokumen diarsipkan" id="dokumen-diarsipkan">
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  Dokumen ini berstatus Diarsipkan dan tidak tampil di
                  repository publik. Keluarkan dari arsip untuk mengembalikannya
                  ke status sebelum pengarsipan.
                </p>
                <Button
                  className="mt-4 w-full"
                  varian="kedua"
                  Ikon={RotateCcw}
                  onClick={bukaKeluarkan}
                  disabled={sedangProses}
                >
                  Keluarkan dari Arsip
                </Button>
              </Bagian>
            )}

          {peran === 'admin_balitbang' && (
            <Bagian judul="Penugasan verifikator" id="penugasan-verifikator">
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                Pilih verifikator yang akan memeriksa dokumen ini. Dokumen
                muncul di daftar Tugas Saya verifikator tersebut.
              </p>
              <label
                htmlFor="pilih-verifikator"
                className="mt-3 mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted"
              >
                Verifikator
              </label>
              <select
                id="pilih-verifikator"
                value={pilihanVerifikator}
                onChange={(event) => setPilihanVerifikator(event.target.value)}
                className="w-full cursor-pointer rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
              >
                <option value="">Belum ditugaskan</option>
                {daftarVerifikator.map((item) => (
                  <option key={item.email} value={item.nama}>
                    {item.nama}
                  </option>
                ))}
              </select>
              <Button
                className="mt-3 w-full"
                onClick={simpanPenugasan}
                disabled={
                  sedangProses ||
                  !pilihanVerifikator ||
                  pilihanVerifikator === dokumen.verifikator
                }
              >
                {sedangProses ? 'Menyimpan…' : 'Simpan penugasan'}
              </Button>
            </Bagian>
          )}

          <Bagian judul="Informasi akses" id="informasi-akses">
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Status akses
                </dt>
                <dd className="mt-0.5 font-semibold text-ink">{akses?.nama ?? '—'}</dd>
                {akses?.keterangan && (
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {akses.keterangan}
                  </p>
                )}
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Izin unduh
                </dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {dokumen.izinUnduh ? 'Diizinkan OPD' : 'Tidak diizinkan OPD'}
                </dd>
              </div>
            </dl>

            <div
              className={`mt-4 rounded-xl border p-3 text-xs font-semibold ${
                izinUnduh.boleh
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-line bg-surface-muted/50 text-ink-muted'
              }`}
            >
              {izinUnduh.boleh
                ? 'File boleh diunduh sesuai izin OPD.'
                : izinUnduh.alasan}
            </div>
          </Bagian>

          <Bagian judul="Riwayat" id="riwayat-dokumen">
            {riwayat.length ? (
              <ol className="mt-4 space-y-4">
                {riwayat.map((item) => {
                  const aksi = ambilAksi(item.aksi)
                  return (
                    <li key={item.id} className="relative border-l border-line pl-4">
                      <span
                        className="absolute -left-[5px] top-1.5 size-2 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${aksi.kelas}`}
                        >
                          {aksi.label}
                        </span>
                        <span className="text-[11px] text-ink-muted">
                          {formatWaktu(item.waktu)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ink">{item.keterangan}</p>
                      <p className="mt-0.5 text-[11px] text-ink-muted">{item.aktor}</p>
                    </li>
                  )
                })}
              </ol>
            ) : (
              <p className="mt-3 text-xs text-ink-muted">
                Belum ada riwayat perubahan.
              </p>
            )}
          </Bagian>
        </div>
      </div>

      <Modal
        terbuka={Boolean(konfirmasi)}
        onTutup={() => setKonfirmasi(null)}
        judul={
          konfirmasi === 'setujui'
            ? 'Setujui publikasi dokumen'
            : 'Publikasikan dokumen'
        }
        keterangan={`${dokumen.kode} · ${dokumen.judul}`}
        aksi={
          <>
            <Button
              varian="kedua"
              onClick={() => setKonfirmasi(null)}
              disabled={sedangProses}
            >
              Batal
            </Button>
            <Button
              Ikon={konfirmasi === 'setujui' ? CheckCircle2 : Globe}
              onClick={() => jalankanPersetujuan(konfirmasi)}
              disabled={sedangProses}
            >
              {sedangProses
                ? 'Memproses…'
                : konfirmasi === 'setujui'
                  ? 'Setujui Publikasi'
                  : 'Publikasikan'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink">
          {konfirmasi === 'setujui'
            ? 'Dokumen akan ditandai Terverifikasi dan langsung ditayangkan di repository sesuai status akses dan izin unduh OPD.'
            : 'Dokumen akan ditayangkan di repository sesuai status akses dan izin unduh OPD.'}
        </p>
        {konfirmasi === 'publikasi' && (
          <p className="mt-2 rounded-xl border border-line bg-surface-muted/40 p-2.5 text-xs text-ink-muted">
            Status akses: {akses?.nama ?? '—'}.
          </p>
        )}
      </Modal>

      <Modal
        terbuka={modalKembalikanAdmin}
        onTutup={() => setModalKembalikanAdmin(false)}
        judul="Kembalikan untuk perbaikan"
        keterangan={`${dokumen.kode} · ${dokumen.judul}`}
        lebar="max-w-xl"
        aksi={
          <>
            <Button
              varian="kedua"
              onClick={() => setModalKembalikanAdmin(false)}
              disabled={sedangProses}
            >
              Batal
            </Button>
            <Button
              Ikon={RotateCcw}
              onClick={kirimKembalikanAdmin}
              disabled={sedangProses}
            >
              {sedangProses ? 'Mengirim…' : 'Kembalikan untuk perbaikan'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label
              htmlFor="catatan-perbaikan-admin"
              className="mb-1.5 block text-sm font-semibold text-ink"
            >
              Catatan perbaikan <span className="text-accent">*</span>
            </label>
            <textarea
              id="catatan-perbaikan-admin"
              rows={4}
              value={catatanAdmin}
              onChange={(event) => {
                setCatatanAdmin(event.target.value)
                setGalatAdmin('')
              }}
              placeholder="Tulis catatan perbaikan untuk OPD…"
              className={KELAS_INPUT}
            />
          </div>
          {galatAdmin && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
            >
              {galatAdmin}
            </p>
          )}
          <p className="text-xs leading-relaxed text-ink-muted">
            Setelah dikembalikan, status dokumen menjadi Perlu Perbaikan dan OPD
            dapat memperbaiki metadata atau mengunggah ulang berkas.
          </p>
        </div>
      </Modal>

      <Modal
        terbuka={modalKembalikan}
        onTutup={() => setModalKembalikan(false)}
        judul="Kembalikan untuk perbaikan"
        keterangan={`${dokumen.kode} · ${dokumen.judul}`}
        lebar="max-w-xl"
        aksi={
          <>
            <Button
              varian="kedua"
              onClick={() => setModalKembalikan(false)}
              disabled={sedangProses}
            >
              Batal
            </Button>
            <Button
              Ikon={RotateCcw}
              onClick={kirimPerbaikan}
              disabled={sedangProses}
            >
              {sedangProses ? 'Mengirim…' : 'Kembalikan untuk perbaikan'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <p className="text-sm font-semibold text-ink">
              Catatan cepat <span className="text-accent">*</span>
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              Pilih satu atau lebih catatan yang sesuai. Catatan perbaikan wajib diisi.
            </p>
            <div className="mt-2 space-y-2">
              {CATATAN_CEPAT.map((catatan) => {
                const dicentang = catatanCepat.includes(catatan)
                return (
                  <label
                    key={catatan}
                    className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-surface p-2.5 text-sm text-ink transition-colors hover:bg-surface-muted/50"
                  >
                    <input
                      type="checkbox"
                      checked={dicentang}
                      onChange={(event) => {
                        setGalatCatatan('')
                        setCatatanCepat((sebelumnya) =>
                          event.target.checked
                            ? [...sebelumnya, catatan]
                            : sebelumnya.filter((item) => item !== catatan),
                        )
                      }}
                      className="mt-0.5 size-4 shrink-0 accent-accent"
                    />
                    <span>{catatan}</span>
                  </label>
                )
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="catatan-perbaikan-bebas"
              className="mb-1.5 block text-sm font-semibold text-ink"
            >
              Catatan tambahan
            </label>
            <textarea
              id="catatan-perbaikan-bebas"
              rows={4}
              value={catatanBebas}
              onChange={(event) => {
                setCatatanBebas(event.target.value)
                setGalatCatatan('')
              }}
              placeholder="Tulis catatan perbaikan yang lebih rinci untuk OPD…"
              className={KELAS_INPUT}
            />
          </div>

          {galatCatatan && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
            >
              {galatCatatan}
            </p>
          )}

          <p className="text-xs leading-relaxed text-ink-muted">
            Setelah dikembalikan, status dokumen menjadi Perlu Perbaikan dan OPD
            dapat memperbaiki metadata atau mengunggah ulang berkas.
          </p>
        </div>
      </Modal>

      <ConfirmModal
        terbuka={modalKeluarkan}
        onTutup={() => {
          if (!sedangProses) setModalKeluarkan(false)
        }}
        judul="Keluarkan dari arsip"
        keterangan={`${dokumen.kode} · ${dokumen.judul}`}
        labelKonfirmasi="Ya, keluarkan"
        onKonfirmasi={jalankanKeluarkan}
        sedangProses={sedangProses}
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
              htmlFor="alasan-keluarkan-arsip-detail"
              className="mb-1.5 block text-sm font-semibold text-ink"
            >
              Alasan (opsional)
            </label>
            <textarea
              id="alasan-keluarkan-arsip-detail"
              rows={3}
              maxLength={300}
              value={alasanKeluarkan}
              onChange={(event) => setAlasanKeluarkan(event.target.value)}
              placeholder="Contoh: dokumen kembali diaktifkan untuk ditinjau ulang."
              className={KELAS_INPUT}
            />
          </div>
        </div>
      </ConfirmModal>
    </>
  )
}
