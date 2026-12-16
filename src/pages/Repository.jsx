import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  Download,
  FileSearch,
  FileText,
  Lock,
  MapPin,
  Search,
  X,
} from 'lucide-react'
import LayoutPublik from '../components/layout/LayoutPublik'
import AccessBadge from '../components/ui/AccessBadge'
import Button from '../components/ui/Button'
import KotakPencarian from '../components/ui/KotakPencarian'
import Paginasi from '../components/ui/Paginasi'
import PesanKosong from '../components/ui/PesanKosong'
import PilihFilter from '../components/ui/PilihFilter'
import useMuatData from '../hooks/useMuatData'
import { useAuth } from '../context/AuthContext'
import { ambilJenisDokumen, JENIS_DOKUMEN } from '../constants/jenisDokumen'
import { ambilSektor, SEKTOR } from '../constants/sektor'
import {
  daftarRepositoryDokumen,
  opsiFilterRepository,
} from '../services/dokumenService'

const PER_HALAMAN = 8

const OPSI_URUTAN = [
  { nilai: 'terbaru', label: 'Terbaru' },
  { nilai: 'tahun', label: 'Tahun (terbaru)' },
  { nilai: 'judul', label: 'Judul (A–Z)' },
]

// Kartu satu hasil repository. Didefinisikan di luar komponen halaman agar
// identitasnya stabil dan fokus kolom pencarian tidak terganggu.
function KartuDokumen({ dokumen, onUnduh }) {
  const jenis = ambilJenisDokumen(dokumen.jenis)
  const sektor = ambilSektor(dokumen.sektor)
  const akses = dokumen.akses ?? {}
  const alamatDetail = `/repository/${dokumen.id}`

  return (
    <article className="flex flex-col rounded-card border border-line bg-surface p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-center gap-2">
        <AccessBadge tingkat={dokumen.tingkatAkses} />
        {jenis && (
          <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
            {jenis.nama}
          </span>
        )}
      </div>

      <h2 className="mt-3 text-lg font-bold leading-snug text-ink">
        <Link to={alamatDetail} className="hover:text-accent">
          {dokumen.judul}
        </Link>
      </h2>

      <dl className="mt-3 grid gap-1.5 text-xs text-ink-muted">
        <div className="flex items-start gap-2">
          <dt className="sr-only">OPD pemilik</dt>
          <FileText className="mt-0.5 size-3.5 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
          <dd className="font-semibold text-ink">{dokumen.opdNama}</dd>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
            {dokumen.tahun}
          </span>
          {sektor && <span>Sektor {sektor.nama}</span>}
          {dokumen.lokasi && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
              {dokumen.lokasi}
            </span>
          )}
        </div>
      </dl>

      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">
        {dokumen.ringkasan}
      </p>

      {dokumen.kataKunci?.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Kata kunci">
          {dokumen.kataKunci.map((kata) => (
            <li
              key={kata}
              className="rounded-full border border-line px-2 py-0.5 text-[11px] text-ink-muted"
            >
              {kata}
            </li>
          ))}
        </ul>
      )}

      {!akses.bolehPratinjau && (
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
          <Lock className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          {akses.pesanFile || 'File memerlukan izin'}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <Link
          to={alamatDetail}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Detail
          <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        </Link>
        {akses.bolehUnduh && (
          <Button
            varian="utama"
            ukuran="kecil"
            Ikon={Download}
            onClick={() => onUnduh(dokumen)}
            aria-label={`Unduh ${dokumen.judul}`}
          >
            Unduh
          </Button>
        )}
      </div>
    </article>
  )
}

export default function Repository() {
  const [searchParams] = useSearchParams()
  const cariAwal = searchParams.get('cari') ?? ''
  const { pengguna } = useAuth()

  const [cari, setCari] = useState(cariAwal)
  const [cariAktif, setCariAktif] = useState(cariAwal)
  const [opd, setOpd] = useState('')
  const [tahun, setTahun] = useState('')
  const [jenis, setJenis] = useState('')
  const [sektor, setSektor] = useState('')
  const [lokasi, setLokasi] = useState('')
  const [kataKunci, setKataKunci] = useState('')
  const [urutan, setUrutan] = useState('terbaru')
  const [halaman, setHalaman] = useState(1)
  const [notifikasi, setNotifikasi] = useState('')

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data, memuat, galat } = useMuatData(async () => {
    const [daftar, opsi] = await Promise.all([
      daftarRepositoryDokumen({
        cari: cariAktif,
        opd,
        tahun,
        jenis,
        sektor,
        lokasi,
        kataKunci,
        urutan,
        halaman,
        perHalaman: PER_HALAMAN,
        // Hak akses dihitung di service; backend asli wajib menegakkan hal yang sama.
        pengguna: pengguna ?? null,
      }),
      opsiFilterRepository({ pengguna: pengguna ?? null }),
    ])
    return { daftar, opsi }
  }, [
    cariAktif,
    opd,
    tahun,
    jenis,
    sektor,
    lokasi,
    kataKunci,
    urutan,
    halaman,
    pengguna?.peran,
    pengguna?.opd,
    pengguna?.email,
  ])

  const daftar = data?.daftar
  const opsi = data?.opsi

  const buatPengubah =
    (setter) =>
    (nilaiBaru) => {
      setter(nilaiBaru)
      setHalaman(1)
    }

  const hapusCari = () => {
    setCari('')
    setCariAktif('')
    setHalaman(1)
  }

  const hapusSemua = () => {
    setCari('')
    setCariAktif('')
    setOpd('')
    setTahun('')
    setJenis('')
    setSektor('')
    setLokasi('')
    setKataKunci('')
    setHalaman(1)
  }

  const unduh = (dokumen) => {
    setNotifikasi(
      `Hak unduh tersedia untuk "${dokumen.judul}". Berkas contoh belum tersedia di tahap prototipe.`,
    )
  }

  // Filter aktif yang bisa dihapus satu per satu.
  const filterAktif = []
  if (cari.trim()) {
    filterAktif.push({
      kunci: 'cari',
      label: `Cari: "${cari.trim()}"`,
      hapus: hapusCari,
    })
  }
  if (opd) {
    const namaOpd = opsi?.opd.find((item) => item.nilai === opd)?.label ?? opd
    filterAktif.push({
      kunci: 'opd',
      label: `OPD: ${namaOpd}`,
      hapus: () => buatPengubah(setOpd)(''),
    })
  }
  if (tahun) {
    filterAktif.push({
      kunci: 'tahun',
      label: `Tahun: ${tahun}`,
      hapus: () => buatPengubah(setTahun)(''),
    })
  }
  if (jenis) {
    filterAktif.push({
      kunci: 'jenis',
      label: `Jenis: ${ambilJenisDokumen(jenis)?.nama ?? jenis}`,
      hapus: () => buatPengubah(setJenis)(''),
    })
  }
  if (sektor) {
    filterAktif.push({
      kunci: 'sektor',
      label: `Sektor: ${ambilSektor(sektor)?.nama ?? sektor}`,
      hapus: () => buatPengubah(setSektor)(''),
    })
  }
  if (lokasi) {
    filterAktif.push({
      kunci: 'lokasi',
      label: `Lokasi: ${lokasi}`,
      hapus: () => buatPengubah(setLokasi)(''),
    })
  }
  if (kataKunci) {
    filterAktif.push({
      kunci: 'kataKunci',
      label: `Kata kunci: ${kataKunci}`,
      hapus: () => buatPengubah(setKataKunci)(''),
    })
  }

  return (
    <LayoutPublik>
      {/* Hero singkat */}
      <section className="relative overflow-hidden bg-sidebar">
        <div
          className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-accent/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/40 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            Repository Publik
          </p>
          <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-tight text-on-dark sm:text-4xl">
            Cari <span className="text-accent">kajian daerah</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-on-dark-muted">
            Gunakan pencarian dan filter untuk menemukan dokumen. Hasil yang tampil
            menyesuaikan hak akses akun Anda.
          </p>

          <div className="mt-6 max-w-3xl">
            <label htmlFor="cari-repository" className="sr-only">
              Cari dokumen repository
            </label>
            <KotakPencarian
              id="cari-repository"
              label="Cari dokumen repository"
              nilai={cari}
              onUbah={setCari}
              placeholder="Cari judul, OPD, tahun, jenis, sektor, lokasi, kata kunci, atau ringkasan…"
              className="[&_input]:py-3.5 [&_input]:text-base"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Filter dan pengurutan selalu terpasang agar fokus ketikan stabil. */}
        <div className="rounded-card border border-line bg-surface p-4 shadow-sm sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <PilihFilter
              label="OPD"
              nilai={opd}
              onUbah={buatPengubah(setOpd)}
              opsi={opsi?.opd ?? []}
              semua="Semua OPD"
            />
            <PilihFilter
              label="Tahun"
              nilai={tahun}
              onUbah={buatPengubah(setTahun)}
              opsi={(opsi?.tahun ?? []).map((item) => ({
                nilai: String(item),
                label: String(item),
              }))}
              semua="Semua tahun"
            />
            <PilihFilter
              label="Jenis kajian"
              nilai={jenis}
              onUbah={buatPengubah(setJenis)}
              opsi={JENIS_DOKUMEN}
              semua="Semua jenis"
            />
            <PilihFilter
              label="Sektor"
              nilai={sektor}
              onUbah={buatPengubah(setSektor)}
              opsi={SEKTOR}
              semua="Semua sektor"
            />
            <PilihFilter
              label="Lokasi"
              nilai={lokasi}
              onUbah={buatPengubah(setLokasi)}
              opsi={(opsi?.lokasi ?? []).map((item) => ({
                nilai: item,
                label: item,
              }))}
              semua="Semua lokasi"
            />
            <PilihFilter
              label="Kata kunci"
              nilai={kataKunci}
              onUbah={buatPengubah(setKataKunci)}
              opsi={(opsi?.kataKunci ?? []).map((item) => ({
                nilai: item,
                label: item,
              }))}
              semua="Semua kata kunci"
            />
            <PilihFilter
              label="Urutkan"
              nilai={urutan}
              onUbah={buatPengubah(setUrutan)}
              opsi={OPSI_URUTAN}
              semua="Terbaru"
            />
          </div>

          {filterAktif.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                Filter aktif
              </span>
              {filterAktif.map((filter) => (
                <button
                  key={filter.kunci}
                  type="button"
                  onClick={filter.hapus}
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent ring-1 ring-inset ring-accent/20 transition-colors hover:bg-accent/20"
                  aria-label={`Hapus filter ${filter.label}`}
                >
                  {filter.label}
                  <X className="size-3" strokeWidth={2} aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                onClick={hapusSemua}
                className="text-xs font-semibold text-ink-muted underline underline-offset-2 hover:text-ink"
              >
                Hapus semua
              </button>
            </div>
          )}
        </div>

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

        <div className="mt-6">
          {galat ? (
            <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
              Data repository gagal dimuat. Coba muat ulang halaman.
            </div>
          ) : memuat ? (
            <div
              aria-busy="true"
              role="status"
              className="rounded-card border border-line bg-surface p-10 text-center text-sm text-ink-muted"
            >
              Memuat dokumen repository…
            </div>
          ) : daftar?.total === 0 ? (
            <div className="rounded-card border border-line bg-surface">
              <PesanKosong
                Ikon={FileSearch}
                judul="Tidak ada dokumen yang sesuai"
                keterangan={
                  filterAktif.length > 0
                    ? 'Ubah kata kunci atau hapus sebagian filter untuk melihat dokumen lain.'
                    : 'Belum ada dokumen yang dapat ditampilkan untuk Anda.'
                }
                aksi={
                  filterAktif.length > 0 ? (
                    <Button varian="kedua" onClick={hapusSemua}>
                      Hapus filter
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <>
              <p className="mb-3 text-sm text-ink-muted" aria-live="polite">
                Menampilkan{' '}
                <span className="font-semibold text-ink">{daftar.data.length}</span>{' '}
                dari <span className="font-semibold text-ink">{daftar.total}</span>{' '}
                dokumen
              </p>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {daftar.data.map((dokumen) => (
                  <KartuDokumen
                    key={dokumen.id}
                    dokumen={dokumen}
                    onUnduh={unduh}
                  />
                ))}
              </div>

              <Paginasi
                halaman={daftar.halaman}
                totalHalaman={daftar.totalHalaman}
                onGanti={(nomor) => {
                  setHalaman(nomor)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            </>
          )}
        </div>
      </section>
    </LayoutPublik>
  )
}
