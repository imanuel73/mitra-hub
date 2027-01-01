import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  FileWarning,
  Lock,
  RotateCcw,
  TriangleAlert,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import Notifikasi from '../../components/ui/Notifikasi'
import PesanKosong from '../../components/ui/PesanKosong'
import VerifikasiBadge from '../../components/ui/VerifikasiBadge'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { AMBANG_PERBAIKAN_HARI } from '../../constants/ambangWaktu'
import {
  detailPerluPerbaikan,
  kirimPengingatPerbaikan,
} from '../../services/perluPerbaikanService'
import { formatTanggal, formatWaktu } from '../../utils/tanggal'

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

export default function DetailPerluPerbaikan() {
  const { id } = useParams()
  const { pengguna } = useAuth()

  const [notifikasi, setNotifikasi] = useState(null)
  const [sedangPengingat, setSedangPengingat] = useState(false)

  const { data: dokumen, memuat, galat } = useMuatData(
    () => detailPerluPerbaikan(id, { pengguna }),
    [id, pengguna?.peran, pengguna?.email, pengguna?.nama],
  )

  const kirimPengingat = async () => {
    if (!dokumen) return
    setSedangPengingat(true)
    try {
      await kirimPengingatPerbaikan(dokumen.id, { pengguna })
      setNotifikasi({
        jenis: 'sukses',
        teks: `Pengingat perbaikan untuk ${dokumen.opdNama} dicatat di riwayat aktivitas. Sistem notifikasi belum tersedia, jadi belum ada notifikasi masuk yang dibuat.`,
      })
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
    } finally {
      setSedangPengingat(false)
    }
  }

  const TautanKembali = (
    <Link
      to="/balitbang/perlu-perbaikan"
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
    >
      <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
      Kembali ke perlu perbaikan
    </Link>
  )

  if (memuat) {
    return (
      <>
        <PageHeader
          label="Dokumen Perlu Perbaikan"
          judul="Detail dokumen perlu perbaikan"
          aksi={TautanKembali}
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
          label="Dokumen Perlu Perbaikan"
          judul="Detail dokumen perlu perbaikan"
          aksi={TautanKembali}
        />
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {galat.message || 'Detail dokumen gagal dimuat. Coba muat ulang halaman.'}
        </div>
      </>
    )
  }

  if (!dokumen) {
    return (
      <>
        <PageHeader
          label="Dokumen Perlu Perbaikan"
          judul="Detail dokumen perlu perbaikan"
          aksi={TautanKembali}
        />
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Dokumen tidak ditemukan"
            keterangan="Dokumen tidak berstatus Perlu Perbaikan atau alamatnya salah."
          />
        </div>
      </>
    )
  }

  const catatan = dokumen.catatanPerbaikan ?? []

  return (
    <>
      <PageHeader
        label="Dokumen Perlu Perbaikan"
        judul={dokumen.judul}
        keterangan={`${dokumen.kode} · ${dokumen.opdNama} · ${dokumen.tahun}`}
        aksi={
          <span className="flex flex-wrap items-center gap-2">
            {TautanKembali}
            <Button
              Ikon={BellRing}
              onClick={kirimPengingat}
              disabled={sedangPengingat}
            >
              {sedangPengingat ? 'Mengirim…' : 'Kirim Pengingat'}
            </Button>
          </span>
        }
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <Lock className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
        <p>
          Halaman ini hanya baca. Perbaikan substansi dan berkas dilakukan oleh
          Operator OPD melalui menu Perlu Perbaikan miliknya.
        </p>
      </div>

      {dokumen.melewatiAmbang && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs font-semibold text-red-700 dark:text-red-300"
        >
          <FileWarning className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <p>
            Dokumen menunggu perbaikan {dokumen.lamaMenungguPerbaikanHari} hari,
            melewati ambang {AMBANG_PERBAIKAN_HARI} hari.
          </p>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Bagian judul="Catatan perbaikan lengkap" id="catatan-perbaikan-lengkap">
            {catatan.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {catatan.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
                        <RotateCcw className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                        {item.oleh || 'Verifikator Balitbang'}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {formatWaktu(item.waktu)}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink">
                      {item.isi}
                    </p>
                    <span
                      className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        item.status === 'terbuka'
                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-200'
                          : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {item.status === 'terbuka'
                        ? 'Menunggu perbaikan OPD'
                        : 'Sudah ditindaklanjuti'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : dokumen.catatanVerifikasi ? (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
                  {dokumen.catatanVerifikasi}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-xs text-ink-muted">
                Belum ada catatan perbaikan.
              </p>
            )}
          </Bagian>

          <Bagian judul="Informasi dokumen" id="informasi-dokumen-perbaikan">
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              {[
                ['Judul kajian', dokumen.judul],
                ['OPD', dokumen.opdNama],
                ['Tahun', dokumen.tahun],
                ['Jenis dokumen', dokumen.jenisNama],
                ['Sektor', dokumen.sektorNama],
                ['Subbidang', dokumen.subbidang || '—'],
                ['Penyusun', dokumen.penyusun || '—'],
                ['Pengunggah', dokumen.pengunggah || '—'],
                ['Tanggal unggah', formatTanggal(dokumen.tanggalUnggah)],
                ['Kata kunci', (dokumen.kataKunci ?? []).join(', ') || '—'],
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
                  Ringkasan
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-ink">
                  {dokumen.ringkasan || '—'}
                </dd>
              </div>
            </dl>
          </Bagian>
        </div>

        <div className="space-y-4">
          <Bagian judul="Status perbaikan" id="status-perbaikan">
            <div className="mt-3 flex flex-wrap gap-2">
              <VerifikasiBadge status={dokumen.statusVerifikasi} />
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Verifikator pengembali</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {dokumen.verifikatorPengembali || '—'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Tanggal dikembalikan</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {formatTanggal(dokumen.tanggalDikembalikan)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Lama menunggu perbaikan</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {dokumen.lamaMenungguPerbaikanHari} hari
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Status keterlambatan</dt>
                <dd className="text-right text-xs font-semibold">
                  {dokumen.melewatiAmbang ? (
                    <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
                      <TriangleAlert className="size-3.5" strokeWidth={2} aria-hidden="true" />
                      Melewati ambang {AMBANG_PERBAIKAN_HARI} hari
                    </span>
                  ) : (
                    <span className="text-emerald-700 dark:text-emerald-300">
                      Belum melewati ambang
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          </Bagian>

          <Bagian judul="Pengingat OPD" id="pengingat-opd">
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Kirim pengingat agar OPD segera menindaklanjuti catatan perbaikan.
              Sistem notifikasi belum tersedia, sehingga pengingat dicatat di
              riwayat aktivitas.
            </p>
            <Button
              className="mt-4 w-full"
              Ikon={BellRing}
              onClick={kirimPengingat}
              disabled={sedangPengingat}
            >
              {sedangPengingat ? 'Mengirim…' : 'Kirim Pengingat'}
            </Button>
            {notifikasi?.jenis === 'sukses' && (
              <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-muted">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" strokeWidth={1.75} aria-hidden="true" />
                Pengingat tercatat. Lihat di menu Riwayat Aktivitas.
              </p>
            )}
          </Bagian>

          <Bagian judul="Tautan dokumen" id="tautan-dokumen-perbaikan">
            <Link
              to={`/balitbang/dokumen/${dokumen.id}`}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
            >
              Buka detail dokumen
            </Link>
          </Bagian>
        </div>
      </div>
    </>
  )
}
