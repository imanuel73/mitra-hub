import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Download,
  FileSearch,
  FileText,
  Lock,
  MapPin,
  Search,
  UserRound,
} from 'lucide-react'
import LayoutPublik from '../components/layout/LayoutPublik'
import AccessBadge from '../components/ui/AccessBadge'
import AksiBerkas from '../components/ui/AksiBerkas'
import PesanKosong from '../components/ui/PesanKosong'
import useMuatData from '../hooks/useMuatData'
import { useAuth } from '../context/AuthContext'
import { ambilJenisDokumen } from '../constants/jenisDokumen'
import { ambilSektor } from '../constants/sektor'
import { ambilTingkatAkses } from '../constants/tingkatAkses'
import { formatTanggal } from '../utils/tanggal'
import { detailRepositoryDokumen } from '../services/dokumenService'
import { izinBerkasDokumen } from '../services/berkasService'

function BarisMeta({ label, children }) {
  return (
    <div className="border-b border-line py-3 last:border-b-0 sm:border-b-0 sm:border-l sm:border-line sm:pl-4 sm:first:border-l-0 sm:first:pl-0">
      <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-semibold text-ink">{children}</dd>
    </div>
  )
}

export default function DetailRepository() {
  const { id } = useParams()
  const { pengguna } = useAuth()
  const [notifikasi, setNotifikasi] = useState('')

  const { data: dokumen, memuat, galat } = useMuatData(
    () => detailRepositoryDokumen(id, { pengguna: pengguna ?? null }),
    [id, pengguna?.peran, pengguna?.opd, pengguna?.email],
  )

  const izinPratinjau = dokumen
    ? izinBerkasDokumen(dokumen, pengguna ?? null, 'pratinjau')
    : { boleh: false, alasan: '' }

  const pesanBerkas = (pesan) => {
    setNotifikasi(pesan?.teks ?? '')
  }

  if (memuat) {
    return (
      <LayoutPublik>
        <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div
            role="status"
            aria-busy="true"
            className="rounded-card border border-line bg-surface p-10 text-center text-sm text-ink-muted"
          >
            Memuat dokumen…
          </div>
        </div>
      </LayoutPublik>
    )
  }

  if (galat || !dokumen) {
    return (
      <LayoutPublik>
        <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-card border border-line bg-surface">
            <PesanKosong
              Ikon={FileSearch}
              judul="Dokumen tidak ditemukan atau Anda tidak memiliki akses"
              keterangan="Dokumen mungkin tidak ada, belum dipublikasikan, atau dibatasi untuk pengguna tertentu."
              aksi={
                <Link
                  to="/repository"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
                >
                  <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  Kembali ke repository
                </Link>
              }
            />
          </div>
        </div>
      </LayoutPublik>
    )
  }

  const jenis = ambilJenisDokumen(dokumen.jenis)
  const sektor = ambilSektor(dokumen.sektor)

  return (
    <LayoutPublik>
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          to="/repository"
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink-muted transition-colors hover:text-accent"
        >
          <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Kembali ke repository
        </Link>

        {/* Metadata publik */}
        <article className="mt-4 rounded-card border border-line bg-surface p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <AccessBadge tingkat={dokumen.tingkatAkses} />
            {jenis && (
              <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
                {jenis.nama}
              </span>
            )}
            {dokumen.tanggalPublikasi && (
              <span className="text-xs text-ink-muted">
                Dipublikasikan {formatTanggal(dokumen.tanggalPublikasi)}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-2xl font-bold leading-tight text-ink sm:text-3xl">
            {dokumen.judul}
          </h1>

          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3">
            <BarisMeta label="OPD pemilik">
              <span className="inline-flex items-start gap-1.5">
                <FileText className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
                {dokumen.opdNama}
              </span>
            </BarisMeta>
            <BarisMeta label="Tahun">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
                {dokumen.tahun}
              </span>
            </BarisMeta>
            <BarisMeta label="Jenis kajian">{jenis?.nama ?? '—'}</BarisMeta>
            <BarisMeta label="Sektor">{sektor?.nama ?? '—'}</BarisMeta>
            <BarisMeta label="Subbidang">{dokumen.subbidang || '—'}</BarisMeta>
            <BarisMeta label="Lokasi">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
                {dokumen.lokasi || '—'}
              </span>
            </BarisMeta>
            <BarisMeta label="Penyusun">
              <span className="inline-flex items-start gap-1.5">
                <UserRound className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
                {dokumen.penyusun || '—'}
              </span>
            </BarisMeta>
            <BarisMeta label="Status akses">
              {ambilTingkatAkses(dokumen.tingkatAkses)?.nama ?? '—'}
            </BarisMeta>
          </dl>

          <section className="mt-8 border-t border-line pt-6">
            <h2 className="text-sm font-bold text-ink">Ringkasan</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {dokumen.ringkasan}
            </p>
          </section>

          {dokumen.kataKunci?.length > 0 && (
            <section className="mt-6">
              <h2 className="text-sm font-bold text-ink">Kata kunci</h2>
              <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Kata kunci">
                {dokumen.kataKunci.map((kata) => (
                  <li
                    key={kata}
                    className="rounded-full border border-line px-2.5 py-1 text-xs text-ink-muted"
                  >
                    {kata}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        {/* Pratinjau dan unduh sesuai hak akses */}
        <section
          aria-labelledby="judul-berkas"
          className="mt-6 rounded-card border border-line bg-surface p-6 shadow-sm sm:p-8"
        >
          <h2 id="judul-berkas" className="text-sm font-bold text-ink">
            Pratinjau dan unduhan
          </h2>

          {notifikasi && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-semibold text-amber-700 dark:text-amber-300"
            >
              <Download className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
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

          {!izinPratinjau.boleh ? (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
              <Lock className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300" strokeWidth={1.75} aria-hidden="true" />
              <div className="text-xs leading-relaxed text-amber-700 dark:text-amber-300">
                <p className="text-sm font-bold">
                  {izinPratinjau.alasan || 'File memerlukan izin'}
                </p>
                <p className="mt-1">
                  Metadata di atas tetap dapat dilihat, tetapi isi file tidak
                  ditampilkan kepada Anda.
                </p>
                {!pengguna && (
                  <p className="mt-2">
                    <Link
                      to="/masuk"
                      className="font-bold underline underline-offset-2"
                    >
                      Masuk
                    </Link>{' '}
                    untuk memeriksa apakah akun Anda memiliki izin.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="mt-4 rounded-xl border border-dashed border-line bg-app p-4 sm:p-6">
                <AksiBerkas
                  jenis="dokumen"
                  sumber={dokumen}
                  pengguna={pengguna ?? null}
                  labelPratinjau="Pratinjau dokumen"
                  labelUnduh="Unduh dokumen"
                  tampilkanInfo
                  tampilkanKeterangan
                  onPesan={pesanBerkas}
                />
              </div>
              <p className="mt-3 text-xs text-ink-muted">
                Catatan verifikasi internal dan riwayat internal tidak ditampilkan
                di halaman publik.
              </p>
            </>
          )}
        </section>

        <div className="mt-6 text-center">
          <Link
            to="/repository"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
          >
            <Search className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Cari dokumen lain
          </Link>
        </div>
      </div>
    </LayoutPublik>
  )
}
