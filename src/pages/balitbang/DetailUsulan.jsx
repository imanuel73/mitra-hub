import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Forward,
  Lock,
  RotateCcw,
  UserRound,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import AksiBerkas from '../../components/ui/AksiBerkas'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Notifikasi from '../../components/ui/Notifikasi'
import PesanKosong from '../../components/ui/PesanKosong'
import RekomendasiOpdBadge from '../../components/ui/RekomendasiOpdBadge'
import StatusUsulanBadge from '../../components/ui/StatusUsulanBadge'
import { ukuranBerkas } from '../../components/ui/UnggahBerkas'
import {
  labelFormatBerkas,
  metadataBerkasSurat,
} from '../../services/berkasService'
import FormMintaTanggapanUlang from '../../components/usulan/FormMintaTanggapanUlang'
import FormTeruskanUsulan from '../../components/usulan/FormTeruskanUsulan'
import FormTutupUsulan from '../../components/usulan/FormTutupUsulan'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { labelStatusUsulan } from '../../constants/statusUsulan'
import {
  detailUsulan,
  mintaTanggapanUlang,
  opsiOpdTujuanUsulan,
  teruskanUsulan,
  tutupUsulan,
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

export default function DetailUsulan() {
  const { id } = useParams()
  const { pengguna } = useAuth()
  const dasar = pengguna?.peran === 'super_admin' ? '/admin/usulan' : '/balitbang/usulan'

  const [notifikasi, setNotifikasi] = useState(null)
  const [versi, setVersi] = useState(0)
  const [modal, setModal] = useState(null)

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

  const tutupModal = () => setModal(null)

  const simpanTeruskan = async (nilai) => {
    const opdLama = usulan.opdTujuan
    const hasil = await teruskanUsulan(usulan.id, nilai, { pengguna })
    setNotifikasi({
      jenis: 'sukses',
      teks:
        opdLama && opdLama !== hasil.opdTujuan
          ? `OPD tujuan diganti. Usulan ${hasil.kode} kini diteruskan ke ${hasil.opdTujuanNama} dengan status ${hasil.statusLabel}.`
          : `Usulan ${hasil.kode} diteruskan ke ${hasil.opdTujuanNama} dengan status ${hasil.statusLabel}.`,
    })
    setModal(null)
    setVersi((sebelumnya) => sebelumnya + 1)
  }

  const simpanMintaUlang = async (nilai) => {
    const hasil = await mintaTanggapanUlang(usulan.id, nilai, { pengguna })
    setNotifikasi({
      jenis: 'sukses',
      teks: `Permintaan tanggapan ulang tersimpan. Status usulan ${hasil.kode} kembali menjadi ${hasil.statusLabel}.`,
    })
    setModal(null)
    setVersi((sebelumnya) => sebelumnya + 1)
  }

  const simpanTutup = async (nilai) => {
    const statusLama = usulan.status
    const hasil = await tutupUsulan(usulan.id, nilai, { pengguna })
    setNotifikasi({
      jenis: 'sukses',
      teks: `Usulan ${hasil.kode} ditutup. Status berubah dari ${labelStatusUsulan(statusLama)} menjadi ${hasil.statusLabel}. Tanggapan akhir kini terlihat oleh pengusul saat cek status.`,
    })
    setModal(null)
    setVersi((sebelumnya) => sebelumnya + 1)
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
  const metaSurat = metadataBerkasSurat(usulan)
  const sudahDiteruskan = Boolean(usulan.opdTujuan)
  const tanggapanOpd = usulan.tanggapanOpd
  const tanggapanAkhir = usulan.tanggapanAkhir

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
                          {ukuranBerkas(metaSurat?.ukuran ?? usulan.surat.ukuran)} ·{' '}
                          {labelFormatBerkas(metaSurat)}
                          {metaSurat?.contoh ? ' · berkas contoh' : ''}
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
                  {usulan.surat && (
                    <p className="mt-1.5 text-[11px] leading-relaxed text-ink-muted">
                      Berkas disimpan di peramban untuk pengembangan. Backend
                      asli wajib menyimpan berkas di penyimpanan aman dengan
                      unduhan terotorisasi.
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

          {tanggapanOpd && (
            <Bagian judul="Tanggapan OPD" id="tanggapan-opd-usulan">
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <RekomendasiOpdBadge rekomendasi={usulan.rekomendasiOpd} />
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink">
                {tanggapanOpd.teks}
              </p>
              {usulan.alasanRekomendasi && (
                <div className="mt-3 rounded-xl border border-line bg-surface-muted/40 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    Alasan
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink">
                    {usulan.alasanRekomendasi}
                  </p>
                </div>
              )}
              <p className="mt-2 text-[11px] text-ink-muted">
                {tanggapanOpd.oleh} · {formatWaktuLengkap(tanggapanOpd.waktu)}
              </p>
            </Bagian>
          )}

          {tanggapanAkhir && (
            <Bagian judul="Tanggapan akhir Balitbang" id="tanggapan-akhir-usulan">
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusUsulanBadge status={tanggapanAkhir.status ?? usulan.status} />
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink">
                {tanggapanAkhir.teks}
              </p>
              <p className="mt-2 text-[11px] text-ink-muted">
                {tanggapanAkhir.oleh || 'Admin Balitbang'} ·{' '}
                {formatWaktuLengkap(tanggapanAkhir.waktu)}
              </p>
            </Bagian>
          )}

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

          <Bagian judul="Tindak lanjut usulan" id="tindak-lanjut-usulan">
            {usulan.ditutup ? (
              <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" strokeWidth={1.75} aria-hidden="true" />
                Usulan sudah ditutup dengan status {usulan.statusLabel}. Tanggapan
                akhir sudah tercatat dan terlihat oleh pengusul.
              </p>
            ) : (
              <>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  Teruskan usulan ke OPD tujuan, minta tanggapan ulang, atau tutup
                  usulan dengan status akhir dan tanggapan akhir untuk pengusul.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Button Ikon={Forward} onClick={() => setModal('teruskan')}>
                    {sudahDiteruskan ? 'Ganti OPD Tujuan' : 'Teruskan ke OPD'}
                  </Button>
                  {sudahDiteruskan && (
                    <Button
                      varian="kedua"
                      Ikon={RotateCcw}
                      onClick={() => setModal('minta')}
                    >
                      Minta Tanggapan Ulang
                    </Button>
                  )}
                  <Button
                    varian="kedua"
                    Ikon={CheckCircle2}
                    onClick={() => setModal('tutup')}
                  >
                    Tutup Usulan
                  </Button>
                </div>
                {!sudahDiteruskan && (
                  <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
                    Usulan perlu diteruskan ke OPD terlebih dahulu agar OPD dapat
                    memberi tanggapan. Usulan tetap dapat ditutup langsung bila
                    diperlukan.
                  </p>
                )}
              </>
            )}
          </Bagian>
        </div>
      </div>

      <Modal
        terbuka={modal === 'teruskan'}
        onTutup={tutupModal}
        judul={sudahDiteruskan ? 'Ganti OPD tujuan' : 'Teruskan ke OPD'}
        keterangan={
          sudahDiteruskan
            ? `Usulan ${usulan.kode} saat ini ditujukan ke ${usulan.opdTujuanNama || '—'}. Mengganti OPD tujuan dicatat di riwayat.`
            : `Pilih OPD tujuan dan tulis catatan penerusan untuk usulan ${usulan.kode}.`
        }
      >
        {modal === 'teruskan' && (
          <FormTeruskanUsulan
            key={`teruskan-${usulan.id}-${usulan.opdTujuan}`}
            opsiOpd={data?.opd ?? []}
            opdAwal={usulan.opdTujuan ?? ''}
            onSimpan={simpanTeruskan}
            onBatal={tutupModal}
          />
        )}
      </Modal>

      <Modal
        terbuka={modal === 'minta'}
        onTutup={tutupModal}
        judul="Minta tanggapan ulang"
        keterangan={`Status usulan ${usulan.kode} akan kembali menjadi Diteruskan ke OPD dan OPD tujuan akan menerima catatan baru.`}
      >
        {modal === 'minta' && (
          <FormMintaTanggapanUlang
            key={`minta-${usulan.id}-${riwayat.length}`}
            onSimpan={simpanMintaUlang}
            onBatal={tutupModal}
          />
        )}
      </Modal>

      <Modal
        terbuka={modal === 'tutup'}
        onTutup={tutupModal}
        judul="Tutup usulan"
        keterangan={`Pilih status akhir dan tulis tanggapan akhir untuk usulan ${usulan.kode}. Setelah ditutup, usulan tidak dapat diubah lagi.`}
      >
        {modal === 'tutup' && (
          <FormTutupUsulan
            key={`tutup-${usulan.id}-${riwayat.length}`}
            onSimpan={simpanTutup}
            onBatal={tutupModal}
          />
        )}
      </Modal>
    </>
  )
}
