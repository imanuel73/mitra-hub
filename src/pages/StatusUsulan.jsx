import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Search } from 'lucide-react'
import LayoutPublik from '../components/layout/LayoutPublik'
import Button from '../components/ui/Button'
import StatusUsulanBadge from '../components/ui/StatusUsulanBadge'
import { cekStatusUsulan } from '../services/usulanService'
import { formatTanggal, formatWaktuLengkap } from '../utils/tanggal'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

function FormCekStatus({ onHasil }) {
  const [kode, setKode] = useState('')
  const [kontak, setKontak] = useState('')
  const [galat, setGalat] = useState('')
  const [mencari, setMencari] = useState(false)

  const kirim = async (event) => {
    event.preventDefault()
    if (!kode.trim()) {
      setGalat('Kode usulan wajib diisi.')
      return
    }
    if (!kontak.trim()) {
      setGalat('Email atau kontak wajib diisi.')
      return
    }

    setMencari(true)
    setGalat('')
    try {
      const hasil = await cekStatusUsulan({ kode, kontak })
      onHasil(hasil)
    } catch (kesalahan) {
      onHasil(null)
      setGalat(kesalahan.message || 'Status usulan gagal dicek. Coba lagi.')
    } finally {
      setMencari(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <div>
        <label htmlFor="cek-kode-usulan" className="mb-1.5 block text-sm font-semibold text-ink">
          Kode usulan <span className="text-accent">*</span>
        </label>
        <input
          id="cek-kode-usulan"
          type="text"
          value={kode}
          onChange={(event) => {
            setKode(event.target.value)
            setGalat('')
          }}
          placeholder="Contoh: USL-2026-0001"
          autoComplete="off"
          className={KELAS_INPUT}
        />
      </div>
      <div>
        <label htmlFor="cek-kontak-usulan" className="mb-1.5 block text-sm font-semibold text-ink">
          Email atau kontak pengusul <span className="text-accent">*</span>
        </label>
        <input
          id="cek-kontak-usulan"
          type="text"
          value={kontak}
          onChange={(event) => {
            setKontak(event.target.value)
            setGalat('')
          }}
          placeholder="Sama dengan yang diisi saat mengirim usulan"
          autoComplete="off"
          aria-describedby="cek-kontak-bantuan"
          className={KELAS_INPUT}
        />
        <p id="cek-kontak-bantuan" className="mt-1.5 text-xs text-ink-muted">
          Demi privasi, status hanya ditampilkan bila kode dan kontak cocok.
        </p>
      </div>

      {galat && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
        >
          {galat}
        </p>
      )}

      <Button type="submit" Ikon={Search} disabled={mencari} className="w-full sm:w-auto">
        {mencari ? 'Mengecek…' : 'Cek Status'}
      </Button>
    </form>
  )
}

export default function StatusUsulan() {
  const [hasil, setHasil] = useState(null)

  return (
    <LayoutPublik>
      <section className="relative overflow-hidden bg-sidebar">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-accent/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/40 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            Usulan Kajian
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight text-on-dark sm:text-4xl">
            Cek <span className="text-accent">status usulan</span> Anda.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-on-dark-muted sm:text-base">
            Masukkan kode usulan dan email atau kontak yang Anda pakai saat
            mengirim usulan untuk melihat status dan tanggapan Balitbang.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
          <FormCekStatus onHasil={setHasil} />
        </div>

        {hasil && (
          <div
            role="status"
            className="mt-6 rounded-card border border-line bg-surface p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">
                  Kode usulan
                </p>
                <p className="mt-1 text-lg font-bold tracking-wide text-ink">{hasil.kode}</p>
              </div>
              <StatusUsulanBadge status={hasil.status} />
            </div>

            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Ringkasan usulan
                </dt>
                <dd className="mt-0.5 font-semibold text-ink">{hasil.ringkasan}</dd>
              </div>
              {hasil.sektorNama && (
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    Sektor
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">{hasil.sektorNama}</dd>
                </div>
              )}
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Tanggal kirim
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {formatTanggal(hasil.tanggalKirim)}
                </dd>
              </div>
              {hasil.opdTujuanNama && (
                <div className="sm:col-span-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    Diteruskan ke OPD
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">{hasil.opdTujuanNama}</dd>
                </div>
              )}
            </dl>

            <h2 className="mt-6 text-sm font-bold text-ink">Tanggapan Balitbang</h2>
            {hasil.riwayat.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {hasil.riwayat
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
                      {entri.catatan && (
                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink">
                          {entri.catatan}
                        </p>
                      )}
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="mt-2 flex items-center gap-2 text-sm text-ink-muted">
                <CheckCircle2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
                Usulan sudah diterima dan belum ada tanggapan tambahan.
              </p>
            )}
          </div>
        )}

        <p className="mt-6 text-center text-xs text-ink-muted">
          <Link
            to="/usulan"
            className="inline-flex items-center gap-1.5 font-semibold text-accent hover:text-accent-hover"
          >
            <ArrowLeft className="size-3.5" strokeWidth={2} aria-hidden="true" />
            Belum mengirim usulan? Buka formulir usulan
          </Link>
        </p>
      </section>
    </LayoutPublik>
  )
}
