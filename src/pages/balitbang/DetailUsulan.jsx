import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  Clock,
  Download,
  FileText,
  Forward,
  Lock,
  Save,
  UserRound,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import Notifikasi from '../../components/ui/Notifikasi'
import PesanKosong from '../../components/ui/PesanKosong'
import StatusUsulanBadge from '../../components/ui/StatusUsulanBadge'
import { ukuranBerkas } from '../../components/ui/UnggahBerkas'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import {
  DAFTAR_STATUS_USULAN,
  labelStatusUsulan,
} from '../../constants/statusUsulan'
import {
  BATAS_PERMASALAHAN,
  detailUsulan,
  opsiOpdTujuanUsulan,
  tanggapiUsulan,
  unduhSuratUsulan,
} from '../../services/usulanService'
import { formatTanggal, formatWaktuLengkap } from '../../utils/tanggal'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

function Bagian({ judul, id, children, className = '' }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-judul`}
      className={`rounded-card border border-line bg-surface p-5 ${className}`}
    >
      <h2 id={`${id}-judul`} className="text-sm font-bold text-ink">
        {judul}
      </h2>
      {children}
    </section>
  )
}

function FormTanggapan({ opsiOpd, onSimpan }) {
  const [status, setStatus] = useState('ditinjau')
  const [catatan, setCatatan] = useState('')
  const [opdTujuan, setOpdTujuan] = useState('')
  const [galat, setGalat] = useState({})
  const [proses, setProses] = useState(false)

  const kirim = async (event) => {
    event.preventDefault()
    const galatBaru = {}
    if (!status) galatBaru.status = 'Status usulan wajib dipilih.'
    if (!catatan.trim()) {
      galatBaru.catatan =
        'Catatan tanggapan wajib diisi karena akan terlihat oleh pengusul.'
    } else if (catatan.trim().length < 5) {
      galatBaru.catatan = 'Catatan tanggapan minimal 5 karakter.'
    }
    if (status === 'diteruskan' && !opdTujuan) {
      galatBaru.opdTujuan = 'OPD tujuan wajib dipilih untuk meneruskan usulan.'
    }
    setGalat(galatBaru)
    if (Object.keys(galatBaru).length > 0) return

    setProses(true)
    try {
      await onSimpan({ status, catatan, opdTujuan })
      setCatatan('')
      setOpdTujuan('')
      setGalat({})
    } catch (kesalahan) {
      setGalat({ umum: kesalahan.message })
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="mt-4 space-y-4">
      <div>
        <label
          htmlFor="tanggapan-status"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Status usulan <span className="text-accent">*</span>
        </label>
        <select
          id="tanggapan-status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value)
            setGalat((sebelumnya) => ({
              ...sebelumnya,
              status: undefined,
              opdTujuan: undefined,
              umum: undefined,
            }))
          }}
          aria-invalid={Boolean(galat.status)}
          className={KELAS_INPUT}
        >
          {DAFTAR_STATUS_USULAN.map((item) => (
            <option key={item.kunci} value={item.kunci}>
              {item.label}
            </option>
          ))}
        </select>
        {galat.status && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.status}
          </p>
        )}
      </div>

      {status === 'diteruskan' && (
        <div>
          <p className="mb-1.5 text-sm font-semibold text-ink">Teruskan ke OPD</p>
          <label
            htmlFor="tanggapan-opd-tujuan"
            className="mb-1.5 block text-xs font-semibold text-ink-muted"
          >
            OPD tujuan <span className="text-accent">*</span>
          </label>
          <select
            id="tanggapan-opd-tujuan"
            value={opdTujuan}
            onChange={(event) => {
              setOpdTujuan(event.target.value)
              setGalat((sebelumnya) => ({
                ...sebelumnya,
                opdTujuan: undefined,
                umum: undefined,
              }))
            }}
            aria-invalid={Boolean(galat.opdTujuan)}
            className={KELAS_INPUT}
          >
            <option value="">Pilih OPD tujuan</option>
            {opsiOpd.map((item) => (
              <option key={item.nilai} value={item.nilai}>
                {item.label}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-ink-muted">
            Status akan berubah menjadi Diteruskan ke OPD. Tindak lanjut di sisi
            Operator OPD penerima belum tersedia.
          </p>
          {galat.opdTujuan && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
              {galat.opdTujuan}
            </p>
          )}
        </div>
      )}

      <div>
        <label
          htmlFor="tanggapan-catatan"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Catatan tanggapan <span className="text-accent">*</span>
        </label>
        <textarea
          id="tanggapan-catatan"
          rows={5}
          maxLength={BATAS_PERMASALAHAN}
          value={catatan}
          onChange={(event) => {
            setCatatan(event.target.value)
            setGalat((sebelumnya) => ({
              ...sebelumnya,
              catatan: undefined,
              umum: undefined,
            }))
          }}
          aria-invalid={Boolean(galat.catatan)}
          aria-describedby="tanggapan-catatan-bantuan"
          placeholder="Tuliskan tanggapan yang akan terlihat oleh pengusul saat cek status."
          className={KELAS_INPUT}
        />
        <p id="tanggapan-catatan-bantuan" className="mt-1.5 text-xs text-ink-muted">
          {catatan.trim().length}/{BATAS_PERMASALAHAN} karakter. Catatan ini
          terlihat oleh pengusul dan tercatat di riwayat aktivitas.
        </p>
        {galat.catatan && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.catatan}
          </p>
        )}
      </div>

      {galat.umum && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
        >
          {galat.umum}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] text-ink-muted">
          Status saat ini akan diganti dengan status yang dipilih.
        </p>
        <Button type="submit" Ikon={Save} disabled={proses}>
          {proses ? 'Menyimpan…' : 'Simpan Tanggapan'}
        </Button>
      </div>
    </form>
  )
}

export default function DetailUsulan() {
  const { id } = useParams()
  const { pengguna } = useAuth()
  const dasar = pengguna?.peran === 'super_admin' ? '/admin/usulan' : '/balitbang/usulan'

  const [notifikasi, setNotifikasi] = useState(null)
  const [versi, setVersi] = useState(0)

  const { data, memuat, galat } = useMuatData(async () => {
    const [usulan, opd] = await Promise.all([
      detailUsulan(id, { pengguna }),
      opsiOpdTujuanUsulan({ pengguna }),
    ])
    return { usulan, opd }
  }, [id, pengguna?.peran, pengguna?.email, pengguna?.nama, versi])

  const usulan = data?.usulan

  const TautanKembali = (
    <Link
      to={dasar}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
    >
      <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
      Kembali ke Usulan Masuk
    </Link>
  )

  const simpanTanggapan = async (nilai) => {
    const statusLama = usulan.status
    const hasil = await tanggapiUsulan(usulan.id, nilai, { pengguna })
    setNotifikasi({
      jenis: 'sukses',
      teks: `Tanggapan tersimpan. Status berubah dari ${labelStatusUsulan(statusLama)} menjadi ${labelStatusUsulan(hasil.status)}${
        hasil.opdTujuanNama ? ` dan diteruskan ke ${hasil.opdTujuanNama}` : ''
      }.`,
    })
    setVersi((sebelumnya) => sebelumnya + 1)
  }

  const unduhSurat = async () => {
    try {
      const hasil = await unduhSuratUsulan(usulan.id, { pengguna })
      setNotifikasi({
        jenis: 'sukses',
        teks: `Surat "${hasil.nama}" (${ukuranBerkas(hasil.ukuran)}, PDF) siap diunduh. Pada prototipe hanya metadata berkas yang disimpan; backend asli wajib melayani unduhan dari penyimpanan aman dengan otorisasi.`,
      })
    } catch (kesalahan) {
      setNotifikasi({
        jenis: 'galat',
        teks: kesalahan.message || 'Surat gagal diunduh.',
      })
    }
  }

  if (memuat && !usulan) {
    return (
      <>
        <PageHeader label="Usulan Masuk" judul="Detail usulan" aksi={TautanKembali} />
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat detail usulan…
        </div>
      </>
    )
  }

  if (galat) {
    return (
      <>
        <PageHeader label="Usulan Masuk" judul="Detail usulan" aksi={TautanKembali} />
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {galat.message || 'Detail usulan gagal dimuat. Coba muat ulang halaman.'}
        </div>
      </>
    )
  }

  if (!usulan) {
    return (
      <>
        <PageHeader label="Usulan Masuk" judul="Detail usulan" aksi={TautanKembali} />
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Usulan tidak ditemukan"
            keterangan="Usulan mungkin sudah dibatalkan atau alamatnya salah."
          />
        </div>
      </>
    )
  }

  const riwayat = usulan.riwayat ?? []

  return (
    <>
      <PageHeader
        label="Usulan Masuk"
        judul={`Usulan ${usulan.kode}`}
        keterangan={`${usulan.nama} · ${usulan.instansi || '—'} · dikirim ${formatTanggal(usulan.tanggalKirim)}`}
        aksi={TautanKembali}
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <Lock className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
        <p>
          Data kontak dan berkas surat di halaman ini bersifat terbatas: hanya
          boleh dilihat Admin Balitbang, Super Admin, dan pengusulnya. Jangan
          membagikannya di luar keperluan tindak lanjut usulan.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Bagian judul="Isian usulan" id="isian-usulan">
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Usulan
                </dt>
                <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink">
                  {usulan.usulan || '—'}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Permasalahan
                </dt>
                <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink">
                  {usulan.permasalahan || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Sektor
                </dt>
                <dd className="mt-0.5 font-medium text-ink">{usulan.sektorNama}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Asal usulan
                </dt>
                <dd className="mt-0.5 font-medium text-ink">{usulan.asalLabel}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Surat dari pimpinan
                </dt>
                <dd className="mt-1">
                  {usulan.surat ? (
                    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface-muted/40 p-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
                        <FileText className="size-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">
                          {usulan.surat.nama}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          {ukuranBerkas(usulan.surat.ukuran)} · PDF
                        </p>
                      </div>
                      <Button varian="kedua" ukuran="kecil" Ikon={Download} onClick={unduhSurat}>
                        Unduh surat
                      </Button>
                    </div>
                  ) : (
                    <p className="text-sm text-ink-muted">Tidak ada surat pimpinan.</p>
                  )}
                  {usulan.surat && (
                    <p className="mt-1.5 text-[11px] leading-relaxed text-ink-muted">
                      Pada prototipe hanya metadata berkas (nama, ukuran, tipe)
                      yang disimpan. Backend asli wajib menyimpan berkas di
                      penyimpanan aman dengan unduhan terotorisasi.
                    </p>
                  )}
                </dd>
              </div>
            </dl>
          </Bagian>

          <Bagian judul="Data pengusul (terbatas)" id="data-pengusul-usulan">
            <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-ink-muted">
              <UserRound className="size-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
              Hanya untuk Admin Balitbang, Super Admin, dan pengusul
            </div>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Nama pengusul
                </dt>
                <dd className="mt-0.5 font-semibold text-ink">{usulan.nama}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Kontak
                </dt>
                <dd className="mt-0.5 font-semibold text-ink">{usulan.kontak}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Instansi/dinas terkait
                </dt>
                <dd className="mt-0.5 font-medium text-ink">{usulan.instansi || '—'}</dd>
              </div>
            </dl>
          </Bagian>

          <Bagian judul="Riwayat status" id="riwayat-usulan">
            <ol className="mt-4 space-y-3">
              {riwayat
                .slice()
                .reverse()
                .map((entri, indeks) => (
                  <li
                    key={`${entri.status}-${entri.waktu}-${indeks}`}
                    className="rounded-xl border border-line bg-surface-muted/40 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusUsulanBadge status={entri.status} />
                      <span className="text-[11px] text-ink-muted">
                        {formatWaktuLengkap(entri.waktu)}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink">
                      {entri.catatan || 'Usulan dikirim oleh pengusul.'}
                    </p>
                    <p className="mt-1.5 text-[11px] text-ink-muted">
                      {entri.oleh || 'Sistem'}
                    </p>
                  </li>
                ))}
            </ol>
          </Bagian>
        </div>

        <div className="space-y-4">
          <Bagian judul="Status usulan" id="status-usulan">
            <div className="mt-3 flex flex-wrap gap-2">
              <StatusUsulanBadge status={usulan.status} />
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Tanggal kirim</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {formatTanggal(usulan.tanggalKirim)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="flex items-center gap-1 text-xs text-ink-muted">
                  <Clock className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Terakhir diperbarui
                </dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {formatWaktuLengkap(usulan.tanggalDiperbarui)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="flex items-center gap-1 text-xs text-ink-muted">
                  <Building2 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  OPD tujuan
                </dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {usulan.opdTujuanNama || '—'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Asal</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {usulan.asalLabel}
                </dd>
              </div>
            </dl>
          </Bagian>

          <Bagian judul="Beri tanggapan" id="form-tanggapan-usulan">
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Setiap perubahan status wajib disertai catatan tanggapan yang
              terlihat oleh pengusul saat cek status. Pilih status Diteruskan ke
              OPD untuk meneruskan usulan ke OPD tujuan.
            </p>
            <FormTanggapan
              key={`${usulan.id}-${riwayat.length}`}
              opsiOpd={data?.opd ?? []}
              onSimpan={simpanTanggapan}
            />
            <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-muted">
              <Forward className="mt-0.5 size-3.5 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
              Tindak lanjut usulan di halaman Operator OPD penerima belum
              tersedia pada tahap ini.
            </p>
          </Bagian>
        </div>
      </div>
    </>
  )
}
