import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  FileStack,
  Globe,
  Search,
  ShieldCheck,
  Tags,
  Upload,
} from 'lucide-react'
import LayoutPublik from '../components/layout/LayoutPublik'
import KotakPencarian from '../components/ui/KotakPencarian'
import useMuatData from '../hooks/useMuatData'
import { statistikRepository } from '../services/dokumenService'

const LANGKAH_CARA_KERJA = [
  {
    nomor: '01',
    judul: 'Unggah',
    Ikon: Upload,
    teks: 'OPD mengirim dokumen kajian beserta metadata dan status aksesnya.',
  },
  {
    nomor: '02',
    judul: 'Verifikasi',
    Ikon: ClipboardCheck,
    teks: 'Verifikator memeriksa informasi dengan checklist yang sama.',
  },
  {
    nomor: '03',
    judul: 'Kurasi',
    Ikon: Tags,
    teks: 'Dokumen ditempatkan pada sektor, subbidang, dan jenis yang tepat.',
  },
  {
    nomor: '04',
    judul: 'Setujui',
    Ikon: ShieldCheck,
    teks: 'Admin Balitbang menyetujui publikasi sesuai hak akses.',
  },
  {
    nomor: '05',
    judul: 'Publikasikan',
    Ikon: Globe,
    teks: 'Dokumen tersedia di repository dan dapat ditemukan semua pengguna.',
  },
]

export default function Beranda() {
  const navigate = useNavigate()
  const [cari, setCari] = useState('')

  const { data: statistik, memuat } = useMuatData(() => statistikRepository(), [])

  const cariSekarang = (event) => {
    event.preventDefault()
    const kueri = cari.trim()
    navigate(kueri ? `/repository?cari=${encodeURIComponent(kueri)}` : '/repository')
  }

  const angka = (nilai) => (memuat ? '…' : (nilai ?? '—'))

  return (
    <LayoutPublik>
      {/* Hero gelap */}
      <section className="relative overflow-hidden bg-sidebar">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-accent/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-20 size-72 rounded-full border border-accent/30"
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/40 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            Repository Kajian Daerah
          </p>
          <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-tight text-on-dark sm:text-4xl lg:text-5xl">
            Temukan <span className="text-accent">kajian daerah</span> yang rapi,
            terbuka, dan tepercaya.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-on-dark-muted sm:text-base">
            Telusuri dokumen perencanaan pembangunan dari seluruh OPD dalam satu
            tempat. Hasil pencarian menyesuaikan hak akses Anda.
          </p>

          <form
            role="search"
            onSubmit={cariSekarang}
            className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center"
          >
            <KotakPencarian
              id="cari-cepat-beranda"
              label="Cari kajian"
              nilai={cari}
              onUbah={setCari}
              placeholder="Cari judul, OPD, sektor, lokasi, atau kata kunci…"
              className="flex-1 [&_input]:py-3.5 [&_input]:text-base"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Search className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Cari
            </button>
          </form>

          <div className="mt-6">
            <Link
              to="/repository"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Jelajahi Repository
              <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Strip statistik oranye */}
      <section aria-label="Ringkasan repository" className="bg-accent text-white">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 divide-y divide-white/20 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          {[
            {
              label: 'Dokumen Dipublikasikan',
              nilai: angka(statistik?.dokumenDipublikasikan),
              Ikon: FileStack,
            },
            {
              label: 'OPD Terlibat',
              nilai: angka(statistik?.jumlahOpd),
              Ikon: Building2,
            },
            {
              label: 'Sektor Kajian',
              nilai: angka(statistik?.jumlahSektor),
              Ikon: Tags,
            },
          ].map(({ label, nilai, Ikon }) => (
            <div key={label} className="flex items-center gap-4 py-6 sm:px-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/15">
                <Ikon className="size-5" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-3xl font-bold tabular-nums">{nilai}</span>
                <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/85">
                  {label}
                </span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Cara kerja */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          Cara Kerja
        </p>
        <h2 className="mt-3 text-2xl font-bold text-ink sm:text-3xl">
          Lima langkah dari unggah sampai publikasi
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
          Setiap dokumen melewati alur yang tercatat, dari pengajuan OPD sampai
          disetujui untuk ditayangkan di repository.
        </p>

        <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {LANGKAH_CARA_KERJA.map(({ nomor, judul, teks, Ikon }) => (
            <li
              key={nomor}
              className="rounded-card border border-line bg-surface p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-accent/10 text-accent">
                  <Ikon className="size-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="text-xs font-bold tabular-nums text-ink-muted">
                  {nomor}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-ink">{judul}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{teks}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 rounded-card bg-sidebar p-6 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
          <div>
            <h2 className="text-lg font-bold text-on-dark">
              Siap mencari kajian untuk kebijakan Anda?
            </h2>
            <p className="mt-1 text-sm text-on-dark-muted">
              Buka repository publik dan gunakan filter OPD, tahun, sektor, atau lokasi.
            </p>
          </div>
          <Link
            to="/repository"
            className="mt-4 inline-flex shrink-0 items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover sm:mt-0"
          >
            Buka Repository
            <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </LayoutPublik>
  )
}
