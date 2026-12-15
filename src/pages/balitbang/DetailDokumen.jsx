import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  FileText,
  XCircle,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import PesanKosong from '../../components/ui/PesanKosong'
import PublikasiBadge from '../../components/ui/PublikasiBadge'
import VerifikasiBadge from '../../components/ui/VerifikasiBadge'
import useMuatData from '../../hooks/useMuatData'
import { ambilAksi } from '../../constants/aktivitas'
import { ambilJenisDokumen } from '../../constants/jenisDokumen'
import { ambilSektor } from '../../constants/sektor'
import { ambilTingkatAkses } from '../../constants/tingkatAkses'
import { ambilStatus } from '../../constants/statusDokumen'
import { detailDokumen } from '../../services/dokumenService'
import {
  checklistDokumen,
  riwayatStatusDokumen,
} from '../../services/verifikasiService'
import { formatTanggal, formatWaktu } from '../../utils/tanggal'
import { cekLihatDokumen, cekUnduhDokumen } from '../../utils/aksesDokumen'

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

function TautanKembali() {
  return (
    <Link
      to="/balitbang/dokumen-masuk"
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
    >
      <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
      Kembali ke dokumen masuk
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

const TEKS_HASIL = {
  lulus: 'Lulus',
  gagal: 'Belum lulus',
  null: 'Belum diperiksa',
}

export default function DetailDokumen() {
  const { id } = useParams()
  const [notifikasi, setNotifikasi] = useState('')

  const { data, memuat, galat } = useMuatData(async () => {
    const dokumen = await detailDokumen(id)
    if (!dokumen) return null
    const [riwayat, checklist] = await Promise.all([
      riwayatStatusDokumen(id),
      checklistDokumen(id),
    ])
    return { dokumen, riwayat, checklist }
  }, [id])

  const dokumen = data?.dokumen
  const riwayat = data?.riwayat ?? []
  const checklist = data?.checklist

  const izinLihat = cekLihatDokumen(dokumen)
  const izinUnduh = cekUnduhDokumen(dokumen)

  const bukaPratinjau = () => {
    if (!izinLihat.boleh) {
      setNotifikasi(izinLihat.alasan)
      return
    }
    setNotifikasi(
      'Pratinjau PDF belum tersedia di tahap prototipe. Data contoh hanya menyimpan metadata.',
    )
  }

  const unduh = () => {
    if (!izinUnduh.boleh) {
      setNotifikasi(izinUnduh.alasan)
      return
    }
    setNotifikasi(
      'Hak unduh tersedia untuk dokumen ini. Berkas contoh belum tersedia di tahap prototipe.',
    )
  }

  if (memuat) {
    return (
      <>
        <PageHeader label="Dokumen Masuk" judul="Detail dokumen" />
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
        <PageHeader label="Dokumen Masuk" judul="Detail dokumen" />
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
          label="Dokumen Masuk"
          judul="Detail dokumen"
          aksi={<TautanKembali />}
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
  const namaBerkas =
    dokumen.berkas?.nama ?? `Dokumen ${dokumen.kode} (berkas contoh)`

  return (
    <>
      <PageHeader
        label="Dokumen Masuk"
        judul={dokumen.judul}
        keterangan={`${dokumen.kode} · ${dokumen.opdNama}`}
        aksi={<TautanKembali />}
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
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Checklist administratif, bukan penilaian ilmiah metodologi.
              Pengisian dan keputusan verifikasi dikerjakan pada sesi berikutnya.
            </p>

            {checklist && (
              <>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5">
                  <p className="text-xs font-semibold text-ink">
                    Butir wajib lulus:{' '}
                    <span className="text-accent">
                      {checklist.wajibLulus} dari {checklist.wajibTotal}
                    </span>
                  </p>
                  {!checklist.sudahDiperiksa && (
                    <span className="rounded-full bg-slate-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                      Belum diperiksa
                    </span>
                  )}
                </div>

                <ul className="mt-4 space-y-2">
                  {checklist.butir.map((butir) => (
                    <li
                      key={butir.id}
                      className="flex items-start gap-3 rounded-xl border border-line p-3"
                    >
                      <span className="mt-0.5">
                        <IkonHasil hasil={butir.hasil} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-ink">{butir.nama}</p>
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
                        <p className="mt-1 text-[11px] font-semibold text-ink-muted">
                          {TEKS_HASIL[String(butir.hasil)] ?? 'Belum diperiksa'}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {dokumen.catatanVerifikasi && (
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
    </>
  )
}
