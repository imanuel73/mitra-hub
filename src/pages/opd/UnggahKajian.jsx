import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleAlert, FileText, Send, Save } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KotakCentang from '../../components/ui/KotakCentang'
import PesanKosong from '../../components/ui/PesanKosong'
import UnggahBerkas from '../../components/ui/UnggahBerkas'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { daftarSektorAktif, subkategoriSektor } from '../../constants/sektor'
import { daftarJenisAktif } from '../../constants/jenisDokumen'
import { TINGKAT_AKSES } from '../../constants/tingkatAkses'
import { PENGATURAN_AWAL, terimaBerkas } from '../../constants/pengaturan'
import { cariOpdDariNama, detailOpd } from '../../services/opdService'
import { buatDokumen } from '../../services/dokumenService'
import { ambilPengaturan, periksaBerkasPengaturan } from '../../services/pengaturanService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 aria-[invalid=true]:border-red-500'

const KELAS_LABEL = 'mb-1.5 block text-sm font-semibold text-ink'

const TAHUN_TERSEDIA = Array.from(
  { length: 7 },
  (_, indeks) => new Date().getFullYear() - indeks,
)

const AWAL = {
  judul: '',
  tahun: String(new Date().getFullYear()),
  jenis: '',
  sektor: '',
  subbidang: '',
  lokasi: '',
  penyusun: '',
  ringkasan: '',
  kataKunci: '',
  sumber: '',
  tingkatAkses: '',
  izinUnduh: false,
  penanggungJawab: '',
}

function Bidang({ id, label, wajib, galat, keterangan, children }) {
  return (
    <div>
      <label htmlFor={id} className={KELAS_LABEL}>
        {label}
        {wajib && <span className="ml-1 text-accent">*</span>}
      </label>
      {children}
      {keterangan && !galat && (
        <p className="mt-1.5 text-xs text-ink-muted">{keterangan}</p>
      )}
      {galat && (
        <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
          {galat}
        </p>
      )}
    </div>
  )
}

function validasi(nilai, { lengkap }) {
  const galat = {}
  if (!nilai.judul.trim()) galat.judul = 'Judul kajian wajib diisi.'
  else if (nilai.judul.trim().length < 10) galat.judul = 'Judul minimal 10 karakter.'

  if (!lengkap) return galat

  if (!nilai.tahun) galat.tahun = 'Tahun kajian wajib dipilih.'
  if (!nilai.jenis) galat.jenis = 'Jenis dokumen wajib dipilih.'
  if (!nilai.sektor) galat.sektor = 'Sektor kajian wajib dipilih.'
  if (!nilai.lokasi.trim()) galat.lokasi = 'Lokasi kajian wajib diisi.'
  if (!nilai.ringkasan.trim()) galat.ringkasan = 'Ringkasan wajib diisi.'
  else if (nilai.ringkasan.trim().length < 30)
    galat.ringkasan = 'Ringkasan minimal 30 karakter.'
  if (!nilai.kataKunci.trim()) galat.kataKunci = 'Isi minimal satu kata kunci.'
  if (!nilai.sumber.trim()) galat.sumber = 'Sumber dokumen wajib diisi.'
  if (!nilai.tingkatAkses) galat.tingkatAkses = 'Status akses wajib dipilih.'
  if (!nilai.penanggungJawab.trim())
    galat.penanggungJawab = 'Penanggung jawab wajib diisi.'
  return galat
}

export default function UnggahKajian() {
  const { pengguna } = useAuth()
  const navigate = useNavigate()
  const [nilai, setNilai] = useState(AWAL)
  const [berkas, setBerkas] = useState(null)
  const [galat, setGalat] = useState({})
  const [pesan, setPesan] = useState(null)
  const [sedangSimpan, setSedangSimpan] = useState(false)
  const [sentuhIzin, setSentuhIzin] = useState(false)

  const { data: pengaturanSistem } = useMuatData(() => ambilPengaturan(), [])
  const pengaturanAktif = pengaturanSistem ?? PENGATURAN_AWAL

  useEffect(() => {
    if (!pengaturanSistem || sentuhIzin) return
    setNilai((sebelumnya) => ({
      ...sebelumnya,
      izinUnduh: Boolean(pengaturanSistem.izinUnduhDefault),
    }))
  }, [pengaturanSistem, sentuhIzin])

  const sektorAktif = daftarSektorAktif()
  const jenisAktif = daftarJenisAktif()
  const subbidangTersedia = subkategoriSektor(nilai.sektor, { hanyaAktif: true })

  const { data: profil, memuat } = useMuatData(async () => {
    const opd = await cariOpdDariNama(pengguna?.opd)
    return opd ? detailOpd(opd.kunci) : null
  }, [pengguna?.opd])

  useEffect(() => {
    if (!profil) return
    setNilai((sebelumnya) => ({
      ...sebelumnya,
      lokasi: sebelumnya.lokasi || profil.lokasi || '',
      penanggungJawab: sebelumnya.penanggungJawab || profil.penanggungJawab || '',
    }))
  }, [profil])

  const ubah = (kunci) => (event) => {
    const nilaiBaru = event.target ? event.target.value : event
    setNilai((sebelumnya) => ({ ...sebelumnya, [kunci]: nilaiBaru }))
    setGalat((sebelumnya) => ({ ...sebelumnya, [kunci]: undefined }))
    setPesan(null)
  }

  const simpan = async (mode) => {
    const lengkap = mode === 'kirim'
    const galatBaru = validasi(nilai, { lengkap })

    if (lengkap) {
      // Validasi ekstensi dan ukuran di UI saja. Backend asli WAJIB memeriksa
      // ekstensi dan tipe konten (MIME) berkas, bukan hanya nama file.
      if (!berkas) {
        galatBaru.berkas = 'Berkas dokumen wajib dipilih sebelum dikirim.'
      } else {
        const periksa = periksaBerkasPengaturan(berkas, pengaturanAktif)
        if (!periksa.boleh) galatBaru.berkas = periksa.alasan
      }
    }
    setGalat(galatBaru)

    if (Object.keys(galatBaru).length > 0) {
      setPesan({
        jenis: 'galat',
        teks: 'Periksa kembali isian yang ditandai sebelum melanjutkan.',
      })
      return
    }
    if (!profil) {
      setPesan({ jenis: 'galat', teks: 'Data OPD belum termuat. Coba lagi.' })
      return
    }

    setSedangSimpan(true)
    setPesan(null)
    try {
      await buatDokumen({
        ...nilai,
        opd: profil.kunci,
        pengunggah: pengguna?.nama ?? '',
        berkas: berkas
          ? { nama: berkas.name, ukuran: berkas.size, tipe: berkas.type }
          : null,
        statusVerifikasi: lengkap ? 'menunggu_verifikasi' : 'draft',
      })
      navigate('/opd/dokumen-saya', {
        state: {
          pesan: lengkap
            ? 'Dokumen terkirim. Status sekarang Menunggu Verifikasi.'
            : 'Dokumen disimpan sebagai Draft. Anda dapat mengirimnya nanti.',
        },
      })
    } catch {
      setPesan({
        jenis: 'galat',
        teks: 'Dokumen gagal disimpan. Coba lagi.',
      })
      setSedangSimpan(false)
    }
  }

  if (!memuat && !profil) {
    return (
      <>
        <PageHeader label="Unggah Kajian" judul="Unggah kajian baru" />
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Data OPD tidak ditemukan"
            keterangan="Akun Anda belum terhubung ke OPD mana pun. Hubungi Admin Balitbang."
          />
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        label="Unggah Kajian"
        judul="Unggah dokumen kajian baru"
        keterangan="Isi metadata sesuai dokumen asli. Setelah dikirim, dokumen masuk antrean verifikasi Balitbang. Dokumen yang diunggah tidak otomatis terverifikasi."
      />

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          simpan('kirim')
        }}
        className="grid gap-4 lg:grid-cols-3"
      >
        <div className="space-y-4 lg:col-span-2">
          <section className="rounded-card border border-line bg-surface p-5">
            <h2 className="text-sm font-bold text-ink">Informasi utama</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Bidang
                  id="judul"
                  label="Judul kajian"
                  wajib
                  galat={galat.judul}
                  keterangan="Tulis judul yang sama dengan sampul dokumen."
                >
                  <input
                    id="judul"
                    type="text"
                    value={nilai.judul}
                    onChange={ubah('judul')}
                    aria-invalid={Boolean(galat.judul)}
                    placeholder="Contoh: Kajian Pengembangan Pasar Rakyat"
                    className={KELAS_INPUT}
                  />
                </Bidang>
              </div>

              <div className="sm:col-span-2">
                <p className={KELAS_LABEL}>OPD pemilik</p>
                <div className="flex items-center gap-3 rounded-xl border border-line bg-surface-muted/50 px-3.5 py-2.5">
                  <FileText className="size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
                  <span className="text-sm font-semibold text-ink">
                    {memuat ? 'Memuat…' : profil?.nama}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-ink-muted">
                  OPD diambil dari akun yang sedang masuk.
                </p>
              </div>

              <Bidang id="tahun" label="Tahun kajian" wajib galat={galat.tahun}>
                <select
                  id="tahun"
                  value={nilai.tahun}
                  onChange={ubah('tahun')}
                  aria-invalid={Boolean(galat.tahun)}
                  className={KELAS_INPUT}
                >
                  <option value="">Pilih tahun</option>
                  {TAHUN_TERSEDIA.map((tahun) => (
                    <option key={tahun} value={tahun}>
                      {tahun}
                    </option>
                  ))}
                </select>
              </Bidang>

              <Bidang id="jenis" label="Jenis dokumen" wajib galat={galat.jenis}>
                <select
                  id="jenis"
                  value={nilai.jenis}
                  onChange={ubah('jenis')}
                  aria-invalid={Boolean(galat.jenis)}
                  className={KELAS_INPUT}
                >
                  <option value="">Pilih jenis</option>
                  {jenisAktif.map((jenis) => (
                    <option key={jenis.kunci} value={jenis.kunci}>
                      {jenis.nama}
                    </option>
                  ))}
                </select>
              </Bidang>

              <Bidang id="sektor" label="Sektor kajian" wajib galat={galat.sektor}>
                <select
                  id="sektor"
                  value={nilai.sektor}
                  onChange={ubah('sektor')}
                  aria-invalid={Boolean(galat.sektor)}
                  className={KELAS_INPUT}
                >
                  <option value="">Pilih sektor</option>
                  {sektorAktif.map((sektor) => (
                    <option key={sektor.kunci} value={sektor.kunci}>
                      {sektor.nama}
                    </option>
                  ))}
                </select>
              </Bidang>

              <Bidang
                id="subbidang"
                label="Subbidang"
                keterangan="Opsional. Pilih istilah yang paling dekat."
              >
                <input
                  id="subbidang"
                  type="text"
                  list="daftar-subbidang"
                  value={nilai.subbidang}
                  onChange={ubah('subbidang')}
                  placeholder="Contoh: UMKM"
                  className={KELAS_INPUT}
                />
                <datalist id="daftar-subbidang">
                  {subbidangTersedia.map((sub) => (
                    <option key={sub.kunci} value={sub.nama} />
                  ))}
                </datalist>
              </Bidang>

              <Bidang id="lokasi" label="Lokasi kajian" wajib galat={galat.lokasi}>
                <input
                  id="lokasi"
                  type="text"
                  value={nilai.lokasi}
                  onChange={ubah('lokasi')}
                  aria-invalid={Boolean(galat.lokasi)}
                  placeholder="Contoh: Kota Mitra"
                  className={KELAS_INPUT}
                />
              </Bidang>

              <Bidang id="penyusun" label="Penyusun atau tim">
                <input
                  id="penyusun"
                  type="text"
                  value={nilai.penyusun}
                  onChange={ubah('penyusun')}
                  placeholder="Contoh: Bidang Perencanaan"
                  className={KELAS_INPUT}
                />
              </Bidang>
            </div>
          </section>

          <section className="rounded-card border border-line bg-surface p-5">
            <h2 className="text-sm font-bold text-ink">Isi dan pencarian</h2>
            <div className="mt-4 grid gap-4">
              <Bidang
                id="ringkasan"
                label="Ringkasan"
                wajib
                galat={galat.ringkasan}
                keterangan="Minimal 30 karakter. Jelaskan tujuan dan hasil utama kajian."
              >
                <textarea
                  id="ringkasan"
                  rows={4}
                  value={nilai.ringkasan}
                  onChange={ubah('ringkasan')}
                  aria-invalid={Boolean(galat.ringkasan)}
                  placeholder="Tulis ringkasan singkat isi kajian."
                  className={KELAS_INPUT}
                />
              </Bidang>

              <Bidang
                id="kataKunci"
                label="Kata kunci"
                wajib
                galat={galat.kataKunci}
                keterangan="Pisahkan dengan koma. Contoh: UMKM, digitalisasi, pasar."
              >
                <input
                  id="kataKunci"
                  type="text"
                  value={nilai.kataKunci}
                  onChange={ubah('kataKunci')}
                  aria-invalid={Boolean(galat.kataKunci)}
                  placeholder="UMKM, digitalisasi, pasar"
                  className={KELAS_INPUT}
                />
              </Bidang>

              <Bidang
                id="sumber"
                label="Sumber dokumen"
                wajib
                galat={galat.sumber}
                keterangan="Asal atau dasar kepemilikan dokumen."
              >
                <input
                  id="sumber"
                  type="text"
                  value={nilai.sumber}
                  onChange={ubah('sumber')}
                  aria-invalid={Boolean(galat.sumber)}
                  placeholder="Contoh: Dokumen perencanaan daerah"
                  className={KELAS_INPUT}
                />
              </Bidang>
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-card border border-line bg-surface p-5">
            <h2 className="text-sm font-bold text-ink">Berkas dan akses</h2>
            <div className="mt-4 space-y-4">
              <div>
                <UnggahBerkas
                  label="Berkas dokumen"
                  terima={terimaBerkas(pengaturanAktif)}
                  ukuranMaksMB={pengaturanAktif.ukuranMaksMB}
                  berkas={berkas}
                  onPilih={(berkasBaru) => {
                    setBerkas(berkasBaru)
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

              <Bidang id="tingkatAkses" label="Status akses" wajib galat={galat.tingkatAkses}>
                <select
                  id="tingkatAkses"
                  value={nilai.tingkatAkses}
                  onChange={ubah('tingkatAkses')}
                  aria-invalid={Boolean(galat.tingkatAkses)}
                  className={KELAS_INPUT}
                >
                  <option value="">Pilih status akses</option>
                  {TINGKAT_AKSES.map((akses) => (
                    <option key={akses.kunci} value={akses.kunci}>
                      {akses.nama}
                    </option>
                  ))}
                </select>
              </Bidang>

              <KotakCentang
                label="Izinkan unduh"
                keterangan="File boleh diunduh pengguna yang berhak."
                dicentang={nilai.izinUnduh}
                onUbah={(dicentang) => {
                  setSentuhIzin(true)
                  setNilai((sebelumnya) => ({ ...sebelumnya, izinUnduh: dicentang }))
                }}
              />

              <Bidang
                id="penanggungJawab"
                label="Penanggung jawab"
                wajib
                galat={galat.penanggungJawab}
                keterangan="Kontak yang dapat dihubungi Balitbang."
              >
                <input
                  id="penanggungJawab"
                  type="text"
                  value={nilai.penanggungJawab}
                  onChange={ubah('penanggungJawab')}
                  aria-invalid={Boolean(galat.penanggungJawab)}
                  className={KELAS_INPUT}
                />
              </Bidang>
            </div>
          </section>

          {pesan && (
            <div
              role="alert"
              className={`flex gap-2 rounded-xl border p-3 text-xs font-semibold ${
                pesan.jenis === 'galat'
                  ? 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              <CircleAlert className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              {pesan.teks}
            </div>
          )}

          <section className="rounded-card border border-line bg-surface p-5">
            <h2 className="text-sm font-bold text-ink">Kirim pengajuan</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Simpan sebagai draft untuk melengkapi nanti, atau kirim sekarang ke
              antrean verifikasi.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Button
                type="submit"
                Ikon={Send}
                disabled={sedangSimpan || memuat || !profil}
              >
                {sedangSimpan ? 'Menyimpan…' : 'Kirim untuk verifikasi'}
              </Button>
              <Button
                varian="kedua"
                Ikon={Save}
                onClick={() => simpan('draft')}
                disabled={sedangSimpan || memuat || !profil}
              >
                Simpan sebagai draft
              </Button>
            </div>
          </section>
        </div>
      </form>
    </>
  )
}
