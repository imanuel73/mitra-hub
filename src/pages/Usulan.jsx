import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Info,
  Lock,
  Send,
  ShieldCheck,
} from 'lucide-react'
import LayoutPublik from '../components/layout/LayoutPublik'
import Button from '../components/ui/Button'
import KotakCentang from '../components/ui/KotakCentang'
import UnggahBerkas from '../components/ui/UnggahBerkas'
import useMuatData from '../hooks/useMuatData'
import {
  BATAS_KONTAK,
  BATAS_NAMA,
  BATAS_PERMASALAHAN,
  BATAS_USULAN,
  INSTANSI_LAINNYA,
  kirimUsulan,
} from '../services/usulanService'
import { daftarSektor } from '../services/masterDataService'
import { daftarOpd } from '../services/opdService'
import { ambilPengaturan } from '../services/pengaturanService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

const NILAI_AWAL = {
  nama: '',
  kontak: '',
  instansi: '',
  instansiLain: '',
  usulan: '',
  permasalahan: '',
  sektor: '',
  setujuPrivasi: false,
  jebakan: '',
}

// Validasi sisi tamu. Service tetap memvalidasi ulang di lapisan data.
// Validasi berkas di UI hanya untuk kenyamanan; backend asli WAJIB
// memvalidasi ekstensi DAN tipe konten (MIME) berkas di server.
function validasiForm(nilai, berkas, ukuranMaksMB) {
  const galat = {}
  const nama = nilai.nama.trim()
  if (!nama) galat.nama = 'Nama pengusul wajib diisi.'
  else if (nama.length > BATAS_NAMA) {
    galat.nama = `Nama pengusul maksimal ${BATAS_NAMA} karakter.`
  }

  const kontak = nilai.kontak.trim()
  if (!kontak) galat.kontak = 'Email atau kontak wajib diisi.'
  else if (kontak.length > BATAS_KONTAK) {
    galat.kontak = `Email atau kontak maksimal ${BATAS_KONTAK} karakter.`
  } else if (kontak.length < 5) {
    galat.kontak = 'Email atau kontak terlalu pendek.'
  } else if (kontak.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(kontak)) {
    galat.kontak = 'Format email tidak valid.'
  } else if (!kontak.includes('@') && kontak.replace(/\D/g, '').length < 8) {
    galat.kontak = 'Isi email yang valid atau nomor kontak minimal 8 angka.'
  }

  if (!nilai.instansi) {
    galat.instansi = 'Instansi atau dinas terkait wajib dipilih.'
  } else if (nilai.instansi === INSTANSI_LAINNYA && !nilai.instansiLain.trim()) {
    galat.instansiLain = 'Nama instansi atau dinas wajib diisi.'
  }

  const isiUsulan = nilai.usulan.trim()
  if (!isiUsulan) galat.usulan = 'Isi usulan wajib diisi.'
  else if (isiUsulan.length > BATAS_USULAN) {
    galat.usulan = `Isi usulan maksimal ${BATAS_USULAN} karakter.`
  }

  const permasalahan = nilai.permasalahan.trim()
  if (!permasalahan) galat.permasalahan = 'Permasalahan wajib diisi.'
  else if (permasalahan.length > BATAS_PERMASALAHAN) {
    galat.permasalahan = `Permasalahan maksimal ${BATAS_PERMASALAHAN} karakter.`
  }

  if (berkas) {
    if (!berkas.name.toLowerCase().endsWith('.pdf')) {
      galat.berkas = 'Surat dari pimpinan harus berupa berkas PDF.'
    } else if (berkas.size > ukuranMaksMB * 1024 * 1024) {
      galat.berkas = `Ukuran surat melebihi batas ${ukuranMaksMB} MB.`
    }
  }

  if (!nilai.setujuPrivasi) {
    galat.setujuPrivasi =
      'Centang pernyataan persetujuan agar Balitbang dapat menindaklanjuti usulan.'
  }
  return galat
}

function FormUsulan({ opsiSektor, opsiOpd, pengaturan, onBerhasil }) {
  const [nilai, setNilai] = useState(NILAI_AWAL)
  const [berkas, setBerkas] = useState(null)
  const [galat, setGalat] = useState({})
  const [galatUmum, setGalatUmum] = useState('')
  const [mengirim, setMengirim] = useState(false)
  const ukuranMaksMB = pengaturan?.ukuranMaksMB ?? 25

  const ubah = (kunci) => (event) => {
    const isi =
      event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setNilai((sebelumnya) => ({ ...sebelumnya, [kunci]: isi }))
    setGalat((sebelumnya) => ({ ...sebelumnya, [kunci]: undefined }))
    setGalatUmum('')
  }

  const kirim = async (event) => {
    event.preventDefault()
    const galatBaru = validasiForm(nilai, berkas, ukuranMaksMB)
    setGalat(galatBaru)
    if (Object.keys(galatBaru).length > 0) {
      setGalatUmum('Periksa kembali isian yang ditandai.')
      return
    }

    setMengirim(true)
    setGalatUmum('')
    try {
      const hasil = await kirimUsulan({
        ...nilai,
        surat: berkas
          ? {
              nama: berkas.name,
              ukuran: berkas.size,
              tipe: berkas.type || 'application/pdf',
            }
          : null,
      })
      setNilai(NILAI_AWAL)
      setBerkas(null)
      setGalat({})
      onBerhasil(hasil)
    } catch (kesalahan) {
      setGalatUmum(kesalahan.message || 'Usulan gagal dikirim. Coba lagi.')
    } finally {
      setMengirim(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="usulan-nama" className="mb-1.5 block text-sm font-semibold text-ink">
            Nama pengusul <span className="text-accent">*</span>
          </label>
          <input
            id="usulan-nama"
            type="text"
            autoComplete="name"
            value={nilai.nama}
            onChange={ubah('nama')}
            maxLength={BATAS_NAMA}
            aria-invalid={Boolean(galat.nama)}
            placeholder="Nama lengkap Anda"
            className={KELAS_INPUT}
          />
          {galat.nama && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
              {galat.nama}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="usulan-kontak" className="mb-1.5 block text-sm font-semibold text-ink">
            Kontak (email atau telepon) <span className="text-accent">*</span>
          </label>
          <input
            id="usulan-kontak"
            type="text"
            value={nilai.kontak}
            onChange={ubah('kontak')}
            maxLength={BATAS_KONTAK}
            aria-invalid={Boolean(galat.kontak)}
            aria-describedby="usulan-kontak-bantuan"
            placeholder="nama@email.com atau nomor telepon"
            className={KELAS_INPUT}
          />
          <p id="usulan-kontak-bantuan" className="mt-1.5 text-xs text-ink-muted">
            Kontak tidak ditampilkan kepada tamu maupun Operator OPD.
          </p>
          {galat.kontak && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
              {galat.kontak}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="usulan-instansi" className="mb-1.5 block text-sm font-semibold text-ink">
            Instansi/dinas terkait <span className="text-accent">*</span>
          </label>
          <select
            id="usulan-instansi"
            value={nilai.instansi}
            onChange={ubah('instansi')}
            aria-invalid={Boolean(galat.instansi)}
            className={KELAS_INPUT}
          >
            <option value="">Pilih instansi atau dinas</option>
            {opsiOpd.map((item) => (
              <option key={item.kunci} value={item.kunci}>
                {item.nama}
              </option>
            ))}
            <option value={INSTANSI_LAINNYA}>Lainnya (isi manual)</option>
          </select>
          {galat.instansi && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
              {galat.instansi}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="usulan-sektor" className="mb-1.5 block text-sm font-semibold text-ink">
            Sektor <span className="text-xs font-normal text-ink-muted">(opsional)</span>
          </label>
          <select
            id="usulan-sektor"
            value={nilai.sektor}
            onChange={ubah('sektor')}
            className={KELAS_INPUT}
          >
            <option value="">Tidak memilih sektor</option>
            {opsiSektor.map((item) => (
              <option key={item.kunci} value={item.kunci}>
                {item.nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      {nilai.instansi === INSTANSI_LAINNYA && (
        <div>
          <label htmlFor="usulan-instansi-lain" className="mb-1.5 block text-sm font-semibold text-ink">
            Nama instansi/dinas lainnya <span className="text-accent">*</span>
          </label>
          <input
            id="usulan-instansi-lain"
            type="text"
            value={nilai.instansiLain}
            onChange={ubah('instansiLain')}
            maxLength={150}
            aria-invalid={Boolean(galat.instansiLain)}
            placeholder="Tulis nama instansi, dinas, atau organisasi Anda"
            className={KELAS_INPUT}
          />
          {galat.instansiLain && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
              {galat.instansiLain}
            </p>
          )}
        </div>
      )}

      <div>
        <label htmlFor="usulan-isi" className="mb-1.5 block text-sm font-semibold text-ink">
          Usulan <span className="text-accent">*</span>
        </label>
        <textarea
          id="usulan-isi"
          rows={4}
          maxLength={BATAS_USULAN}
          value={nilai.usulan}
          onChange={ubah('usulan')}
          aria-invalid={Boolean(galat.usulan)}
          aria-describedby="usulan-isi-hitung"
          placeholder="Tuliskan usulan kajian yang Anda ajukan."
          className={KELAS_INPUT}
        />
        <p id="usulan-isi-hitung" className="mt-1.5 text-xs text-ink-muted">
          {nilai.usulan.trim().length}/{BATAS_USULAN} karakter
        </p>
        {galat.usulan && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.usulan}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="usulan-permasalahan" className="mb-1.5 block text-sm font-semibold text-ink">
          Permasalahan <span className="text-accent">*</span>
        </label>
        <textarea
          id="usulan-permasalahan"
          rows={4}
          maxLength={BATAS_PERMASALAHAN}
          value={nilai.permasalahan}
          onChange={ubah('permasalahan')}
          aria-invalid={Boolean(galat.permasalahan)}
          aria-describedby="usulan-permasalahan-hitung"
          placeholder="Jelaskan permasalahan yang melatarbelakangi usulan ini."
          className={KELAS_INPUT}
        />
        <p id="usulan-permasalahan-hitung" className="mt-1.5 text-xs text-ink-muted">
          {nilai.permasalahan.trim().length}/{BATAS_PERMASALAHAN} karakter
        </p>
        {galat.permasalahan && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.permasalahan}
          </p>
        )}
      </div>

      <div>
        <UnggahBerkas
          label="Surat dari pimpinan (tidak wajib)"
          keterangan={`Satu berkas PDF saja. Ukuran maksimal ${ukuranMaksMB} MB mengikuti Pengaturan Sistem.`}
          terima=".pdf"
          ukuranMaksMB={ukuranMaksMB}
          berkas={berkas}
          onPilih={(file) => {
            setBerkas(file)
            setGalat((sebelumnya) => ({ ...sebelumnya, berkas: undefined }))
          }}
          onHapus={() => setBerkas(null)}
        />
        {galat.berkas && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.berkas}
          </p>
        )}
      </div>

      <KotakCentang
        label="Data saya boleh digunakan untuk menindaklanjuti usulan ini."
        wajib
        dicentang={nilai.setujuPrivasi}
        onUbah={(dicentang) => {
          setNilai((sebelumnya) => ({ ...sebelumnya, setujuPrivasi: dicentang }))
          setGalat((sebelumnya) => ({ ...sebelumnya, setujuPrivasi: undefined }))
          setGalatUmum('')
        }}
      />
      {galat.setujuPrivasi && (
        <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-400">
          {galat.setujuPrivasi}
        </p>
      )}

      {/* Kolom jebakan (honeypot) untuk bot. Jangan diisi pengguna. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-10000px] top-auto h-px w-px overflow-hidden"
      >
        <label htmlFor="usulan-jebakan">Jangan isi kolom ini</label>
        <input
          id="usulan-jebakan"
          name="situs_web"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={nilai.jebakan}
          onChange={ubah('jebakan')}
        />
      </div>

      {galatUmum && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
        >
          {galatUmum}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="flex items-center gap-1.5 text-xs text-ink-muted">
          <Lock className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          Data kontak dan surat hanya dilihat Admin Balitbang, Super Admin, dan
          pengusul.
        </p>
        <Button type="submit" Ikon={Send} disabled={mengirim}>
          {mengirim ? 'Mengirim…' : 'Kirim Usulan'}
        </Button>
      </div>
    </form>
  )
}

export default function Usulan() {
  const [hasil, setHasil] = useState(null)

  const { data: opsi, memuat: memuatOpsi } = useMuatData(async () => {
    const [sektor, opd, pengaturan] = await Promise.all([
      daftarSektor({ aktif: true }),
      daftarOpd({ aktif: true }),
      ambilPengaturan(),
    ])
    return { sektor, opd, pengaturan }
  }, [])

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
            Sampaikan <span className="text-accent">usulan kajian</span> untuk
            pembangunan daerah.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-on-dark-muted sm:text-base">
            Masyarakat, akademisi, dan organisasi dapat mengusulkan topik kajian
            kepada Balitbang tanpa perlu masuk. Usulan ditinjau oleh Admin
            Balitbang, lalu status dan tanggapan akhirnya dapat Anda cek dengan
            kode usulan dan nama pengusul.
          </p>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="lg:col-span-2">
          <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
            <h2 className="text-lg font-bold text-ink">Formulir usulan kajian</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              Isian bertanda <span className="font-semibold text-accent">*</span>{' '}
              wajib diisi. Usulan ini terpisah dari pengajuan dokumen kajian OPD.
            </p>

            {hasil ? (
              <div
                role="status"
                className="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 size-5 shrink-0 text-emerald-600"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-base font-bold text-ink">
                      Usulan berhasil dikirim
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      Simpan kode usulan berikut untuk mengecek status dan
                      tanggapan Balitbang:
                    </p>
                    <p className="mt-3 inline-flex rounded-xl border border-line bg-surface px-4 py-2 text-lg font-bold tracking-wide text-ink">
                      {hasil.kode}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to="/usulan/status"
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
                  >
                    Cek Status Usulan
                    <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                  <Button varian="kedua" onClick={() => setHasil(null)}>
                    Kirim usulan lain
                  </Button>
                </div>
              </div>
            ) : memuatOpsi ? (
              <div
                aria-busy="true"
                className="mt-5 rounded-xl border border-line bg-surface-muted/40 p-6 text-center text-sm text-ink-muted"
              >
                Memuat pilihan instansi, sektor, dan pengaturan…
              </div>
            ) : (
              <div className="mt-5">
                <FormUsulan
                  opsiSektor={opsi?.sektor ?? []}
                  opsiOpd={opsi?.opd ?? []}
                  pengaturan={opsi?.pengaturan}
                  onBerhasil={setHasil}
                />
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-card border border-line bg-surface p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Info className="size-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
              Cara kerja usulan
            </h2>
            <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-muted">
              <li>1. Anda mengisi formulir tanpa perlu masuk.</li>
              <li>2. Sistem memberi kode usulan acak, contoh USL-2026-7KQ9X2.</li>
              <li>3. Admin Balitbang meninjau dan memberi tanggapan akhir.</li>
              <li>4. Anda mengecek status dengan kode dan nama pengusul yang sama.</li>
            </ol>
          </div>
          <div className="rounded-card border border-line bg-surface p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
              <ShieldCheck className="size-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
              Privasi dan batas layanan
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              Data kontak dan surat pimpinan hanya dapat diakses Admin
              Balitbang, Super Admin, dan pengusul. Usulan tidak ditampilkan di
              repository maupun daftar publik. Batas kiriman berlaku untuk
              mencegah spam.
            </p>
            <Link
              to="/usulan/status"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-hover"
            >
              Sudah mengirim usulan? Cek status
              <ArrowRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </section>
    </LayoutPublik>
  )
}
