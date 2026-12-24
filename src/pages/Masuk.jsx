import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Users,
} from 'lucide-react'
import Brand from '../components/ui/Brand'
import { useAuth } from '../context/AuthContext'
import { AKUN_CONTOH } from '../constants/pengguna'
import { PERAN } from '../constants/peran'
import {
  DEFAULT_PASSWORD_AWAL,
  PATH_GANTI_KATA_SANDI_PERTAMA,
} from '../constants/keamanan'

function pilihTujuan(pengguna, dari) {
  if (pengguna.harusGantiSandi) return PATH_GANTI_KATA_SANDI_PERTAMA
  const awalan = PERAN[pengguna.peran].prefix
  if (dari && (dari === awalan || dari.startsWith(`${awalan}/`))) return dari
  return PERAN[pengguna.peran].dashboardPath
}

export default function Masuk() {
  const { pengguna, masuk } = useAuth()
  const navigate = useNavigate()
  const lokasi = useLocation()
  const [email, setEmail] = useState('')
  const [kataSandi, setKataSandi] = useState('')
  const [lihatSandi, setLihatSandi] = useState(false)
  const [galat, setGalat] = useState('')
  const [proses, setProses] = useState(false)

  if (pengguna) {
    return <Navigate to={pilihTujuan(pengguna, lokasi.state?.dari)} replace />
  }

  const kirim = async (event) => {
    event.preventDefault()
    if (proses) return
    setProses(true)
    setGalat('')
    try {
      const hasil = await masuk({ email, kataSandi })
      if (!hasil.berhasil) {
        setGalat(hasil.pesan)
        return
      }
      setGalat('')
      navigate(pilihTujuan(hasil.pengguna, lokasi.state?.dari), { replace: true })
    } finally {
      setProses(false)
    }
  }

  const isiAkun = (akun) => {
    setEmail(akun.email)
    setKataSandi(DEFAULT_PASSWORD_AWAL)
    setGalat('')
  }

  return (
    <div className="grid min-h-screen bg-app lg:grid-cols-2">
      {/* Panel gelap */}
      <div className="relative overflow-hidden bg-sidebar px-6 py-10 sm:px-10 lg:flex lg:flex-col lg:justify-between lg:py-12">
        <div
          className="pointer-events-none absolute -right-24 -top-20 size-72 rounded-full bg-accent/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-16 size-64 rounded-full border border-accent/30"
          aria-hidden="true"
        />

        <div className="relative">
          <Brand />
          <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-accent/40 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
            Modul Kurator dan Verifikator
          </p>
          <h1 className="mt-5 max-w-md text-3xl font-bold leading-tight text-on-dark sm:text-4xl">
            Satu pintu untuk{' '}
            <span className="text-accent">kajian daerah</span> yang rapi dan
            tepercaya.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-on-dark-muted">
            Unggah, periksa, dan publikasikan dokumen perencanaan pembangunan
            dalam satu alur kerja yang tercatat.
          </p>
        </div>

        <ul className="relative mt-10 hidden gap-4 lg:grid">
          {[
            { ikon: Building2, teks: 'OPD mengirim metadata lengkap sekali saja.' },
            { ikon: ClipboardCheck, teks: 'Verifikator memeriksa dengan checklist yang sama.' },
            { ikon: ShieldCheck, teks: 'Publikasi hanya setelah persetujuan tercatat.' },
          ].map(({ ikon: Ikon, teks }) => (
            <li key={teks} className="flex items-start gap-3 text-sm text-on-dark-muted">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-surface text-accent">
                <Ikon className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="pt-1.5">{teks}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Panel form */}
      <div className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="rounded-card border border-line bg-surface p-6 shadow-sm sm:p-8">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
              <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
              Masuk
            </p>
            <h2 className="mt-3 text-2xl font-bold text-ink">Selamat datang kembali</h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              Masuk dengan akun Balitbang atau OPD Anda.
            </p>

            <form className="mt-6 space-y-4" onSubmit={kirim} noValidate>
              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-ink">
                  Email
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nama@mitrahub.go.id"
                    aria-invalid={galat ? 'true' : undefined}
                    className="w-full rounded-xl border border-line bg-app py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent focus:bg-surface focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="kata-sandi" className="block text-xs font-semibold text-ink">
                  Kata sandi
                </label>
                <div className="relative mt-1.5">
                  <LockKeyhole
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <input
                    id="kata-sandi"
                    name="kata-sandi"
                    type={lihatSandi ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={kataSandi}
                    onChange={(event) => setKataSandi(event.target.value)}
                    placeholder="Masukkan kata sandi"
                    aria-invalid={galat ? 'true' : undefined}
                    className="w-full rounded-xl border border-line bg-app py-2.5 pl-9 pr-11 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent focus:bg-surface focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setLihatSandi((sebelumnya) => !sebelumnya)}
                    aria-label={lihatSandi ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    aria-pressed={lihatSandi}
                    className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                  >
                    {lihatSandi ? (
                      <EyeOff className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {galat && (
                <p
                  role="alert"
                  className="rounded-xl border border-accent/30 bg-accent/10 px-3 py-2 text-xs font-medium text-accent"
                >
                  {galat}
                </p>
              )}

              <button
                type="submit"
                disabled={proses}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {proses ? 'Memeriksa…' : 'Masuk'}
                <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </form>

            <div className="mt-6 border-t border-line pt-5">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                <Users className="size-3.5" strokeWidth={2} aria-hidden="true" />
                Akun contoh
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-muted">
                Login masih tiruan. Klik salah satu akun untuk mengisi form.
                Kata sandi: <span className="font-semibold text-ink">{DEFAULT_PASSWORD_AWAL}</span>
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {AKUN_CONTOH.map((akun) => (
                  <li key={akun.email}>
                    <button
                      type="button"
                      onClick={() => isiAkun(akun)}
                      className="w-full rounded-xl border border-line bg-app px-3 py-2 text-left transition-colors hover:border-accent/50 hover:bg-surface"
                    >
                      <span className="block text-[11px] font-semibold text-ink">
                        {PERAN[akun.peran].label}
                      </span>
                      <span className="block truncate text-[10px] text-ink-muted">
                        {akun.email}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-4 text-center text-[11px] text-ink-muted">
            Belum punya akun? Hubungi Admin Balitbang untuk pendaftaran OPD.
          </p>
        </div>
      </div>
    </div>
  )
}
