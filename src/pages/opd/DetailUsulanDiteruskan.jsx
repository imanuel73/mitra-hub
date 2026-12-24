import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  Clock,
  FileText,
  Lock,
  UserRound,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import AksiBerkas from '../../components/ui/AksiBerkas'
import Notifikasi from '../../components/ui/Notifikasi'
import PesanKosong from '../../components/ui/PesanKosong'
import RekomendasiOpdBadge from '../../components/ui/RekomendasiOpdBadge'
import StatusUsulanBadge from '../../components/ui/StatusUsulanBadge'
import { ukuranBerkas } from '../../components/ui/UnggahBerkas'
import {
  labelFormatBerkas,
  metadataBerkasSurat,
} from '../../services/berkasService'
import FormTanggapanOpd from '../../components/usulan/FormTanggapanOpd'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import {
  detailUsulanDiteruskanOpd,
  tanggapiUsulanOpd,
} from '../../services/usulanService'
import { formatTanggal, formatWaktuLengkap } from '../../utils/tanggal'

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

export default function DetailUsulanDiteruskan() {
  const { id } = useParams()
  const { pengguna } = useAuth()
  const [notifikasi, setNotifikasi] = useState(null)
  const [versi, setVersi] = useState(0)

  const { data, memuat, galat } = useMuatData(
    () => detailUsulanDiteruskanOpd(id, { pengguna }),
    [id, pengguna?.peran, pengguna?.email, pengguna?.opd, versi],
  )

  const usulan = data

  const TautanKembali = (
    <Link
      to="/opd/usulan-diteruskan"
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
    >
      <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
      Kembali ke Usulan Diteruskan
    </Link>
  )

  const simpanTanggapan = async (nilai) => {
    const hasil = await tanggapiUsulanOpd(usulan.id, nilai, { pengguna })
    setNotifikasi({
      jenis: 'sukses',
      teks: `Tanggapan usulan ${hasil.kode} tersimpan. Status menjadi ${hasil.statusLabel}.`,
    })
    setVersi((sebelumnya) => sebelumnya + 1)
  }

  if (memuat && !usulan) {
    return (
      <>
        <PageHeader label="Usulan Diteruskan" judul="Detail usulan" aksi={TautanKembali} />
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
        <PageHeader label="Usulan Diteruskan" judul="Detail usulan" aksi={TautanKembali} />
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {galat.message || 'Detail usulan gagal dimuat. Coba muat ulang halaman.'}
        </div>
      </>
    )
  }

  if (!usulan) {
    return (
      <>
        <PageHeader label="Usulan Diteruskan" judul="Detail usulan" aksi={TautanKembali} />
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Usulan tidak ditemukan"
            keterangan="Usulan ini tidak ditujukan ke OPD Anda atau sudah tidak tersedia."
          />
        </div>
      </>
    )
  }

  const riwayatPenerusan = usulan.riwayatPenerusan ?? []
  const metaSurat = metadataBerkasSurat(usulan)
  const tanggapanAwal = usulan.tanggapanOpd
    ? {
        teks: usulan.tanggapanOpd.teks ?? '',
        rekomendasi: usulan.tanggapanOpd.rekomendasi ?? usulan.rekomendasiOpd ?? '',
        alasan: usulan.tanggapanOpd.alasan ?? usulan.alasanRekomendasi ?? '',
      }
    : null

  return (
    <>
      <PageHeader
        label="Usulan Diteruskan"
        judul={`Usulan ${usulan.kode}`}
        keterangan={`${usulan.nama} · ${usulan.instansi || '—'} · diteruskan ${formatTanggal(
          usulan.tanggalDiteruskan ?? usulan.tanggalDiperbarui ?? usulan.tanggalKirim,
        )}`}
        aksi={TautanKembali}
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <Lock className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
        <p>
          Halaman ini hanya untuk Operator OPD tujuan. Kontak pengusul tidak
          ditampilkan kepada OPD. Surat pimpinan hanya dapat dilihat.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Bagian judul="Isian usulan" id="isian-usulan-opd">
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
                          {ukuranBerkas(metaSurat?.ukuran ?? usulan.surat.ukuran)} ·{' '}
                          {labelFormatBerkas(metaSurat)}
                          {metaSurat?.contoh ? ' · berkas contoh' : ''} · hanya lihat
                        </p>
                      </div>
                      <AksiBerkas
                        jenis="surat_usulan"
                        sumber={usulan}
                        pengguna={pengguna}
                        ukuran="kecil"
                        labelPratinjau="Pratinjau surat"
                        labelUnduh="Unduh surat"
                        tampilkanKeterangan
                        onPesan={(pesan) =>
                          setNotifikasi({
                            jenis: pesan?.jenis === 'galat' ? 'galat' : 'info',
                            teks: pesan?.teks ?? '',
                          })
                        }
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-ink-muted">Tidak ada surat pimpinan.</p>
                  )}
                </dd>
              </div>
            </dl>
          </Bagian>

          <Bagian judul="Data pengusul" id="data-pengusul-opd">
            <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-ink-muted">
              <UserRound className="size-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
              Kontak pengusul tidak ditampilkan kepada OPD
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
                  Instansi/dinas terkait
                </dt>
                <dd className="mt-0.5 font-medium text-ink">{usulan.instansi || '—'}</dd>
              </div>
            </dl>
          </Bagian>

          <Bagian judul="Catatan penerusan dari Admin" id="catatan-penerusan-opd">
            {riwayatPenerusan.length > 0 ? (
              <ol className="mt-4 space-y-3">
                {riwayatPenerusan
                  .slice()
                  .reverse()
                  .map((entri, indeks) => (
                    <li
                      key={`${entri.waktu}-${indeks}`}
                      className="rounded-xl border border-line bg-surface-muted/40 p-4"
                    >
                      <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
                        {entri.catatan}
                      </p>
                      <p className="mt-1.5 text-[11px] text-ink-muted">
                        {entri.oleh} · {formatWaktuLengkap(entri.waktu)}
                      </p>
                    </li>
                  ))}
              </ol>
            ) : (
              <p className="mt-2 text-sm text-ink-muted">Belum ada catatan penerusan.</p>
            )}
          </Bagian>

          {usulan.tanggapanAkhir?.teks && (
            <Bagian judul="Tanggapan akhir Balitbang" id="tanggapan-akhir-opd">
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink">
                {usulan.tanggapanAkhir.teks}
              </p>
              <p className="mt-2 text-[11px] text-ink-muted">
                {usulan.tanggapanAkhir.oleh || 'Admin Balitbang'} ·{' '}
                {formatWaktuLengkap(usulan.tanggapanAkhir.waktu)}
              </p>
            </Bagian>
          )}
        </div>

        <div className="space-y-4">
          <Bagian judul="Status usulan" id="status-usulan-opd">
            <div className="mt-3 flex flex-wrap gap-2">
              <StatusUsulanBadge status={usulan.status} />
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Diteruskan oleh</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  Admin Balitbang
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Tanggal diteruskan</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {formatTanggal(
                    usulan.tanggalDiteruskan ?? usulan.tanggalDiperbarui ?? usulan.tanggalKirim,
                  )}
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
            </dl>
          </Bagian>

          {usulan.tanggapanOpd && (
            <Bagian judul="Tanggapan OPD tersimpan" id="tanggapan-opd-tersimpan">
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <RekomendasiOpdBadge rekomendasi={usulan.rekomendasiOpd} />
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink">
                {usulan.tanggapanOpd.teks}
              </p>
              {usulan.tanggapanOpd.alasan && (
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  Alasan: {usulan.tanggapanOpd.alasan}
                </p>
              )}
              <p className="mt-2 text-[11px] text-ink-muted">
                {usulan.tanggapanOpd.oleh} · {formatWaktuLengkap(usulan.tanggapanOpd.waktu)}
              </p>
            </Bagian>
          )}

          <Bagian judul="Beri tanggapan" id="form-tanggapan-opd">
            {usulan.bisaDitanggapi ? (
              <>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  Tuliskan tanggapan dan rekomendasi untuk usulan ini. Tanggapan
                  dapat diubah selama Admin Balitbang belum menutup usulan.
                </p>
                <div className="mt-4">
                  <FormTanggapanOpd
                    key={`${usulan.id}-${usulan.tanggapanOpd?.waktu ?? 'awal'}`}
                    tanggapanAwal={tanggapanAwal}
                    onSimpan={simpanTanggapan}
                  />
                </div>
              </>
            ) : (
              <p className="mt-2 text-sm text-ink-muted">
                Usulan sudah ditutup oleh Admin Balitbang. Tanggapan tidak dapat
                diubah lagi.
              </p>
            )}
          </Bagian>
        </div>
      </div>
    </>
  )
}
