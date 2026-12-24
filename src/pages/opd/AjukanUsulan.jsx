import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Lock, Save, Send } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KotakCentang from '../../components/ui/KotakCentang'
import PesanKosong from '../../components/ui/PesanKosong'
import UnggahBerkas from '../../components/ui/UnggahBerkas'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import {
  BATAS_PERMASALAHAN,
  BATAS_USULAN,
  detailUsulanOpd,
  kirimUsulanOpd,
  ubahUsulanOpd,
} from '../../services/usulanService'
import { daftarSektor } from '../../services/masterDataService'
import { ambilPengaturan } from '../../services/pengaturanService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

const KELAS_TERKUNCI =
  'w-full cursor-not-allowed rounded-xl border border-line bg-surface-muted px-3.5 py-2.5 text-sm text-ink-muted'

function validasiForm(nilai, berkas, ukuranMaksMB) {
  const galat = {}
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

function FormUsulanOpd({
  pengguna,
  opsiSektor,
  pengaturan,
  usulanAwal = null,
  modeUbah = false,
  onBerhasil,
}) {
  const [nilai, setNilai] = useState(() => ({
    usulan: usulanAwal?.usulan ?? '',
    permasalahan: usulanAwal?.permasalahan ?? '',
    sektor: usulanAwal?.sektor ?? '',
    setujuPrivasi: Boolean(usulanAwal?.persetujuanData ?? usulanAwal),
  }))
  const [berkas, setBerkas] = useState(() =>
    usulanAwal?.surat
      ? {
          name: usulanAwal.surat.nama,
          size: usulanAwal.surat.ukuran,
          type: usulanAwal.surat.tipe,
          file_id: usulanAwal.surat.file_id,
        }
      : null,
  )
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
    const data = {
      ...nilai,
      // Kirim berkas asli (File) atau metadata ber-file_id agar service
      // menyimpan berkas baru ke IndexedDB tanpa menghapus berkas lama.
      surat: berkas ?? null,
    }
    try {
      const hasil = modeUbah
        ? await ubahUsulanOpd(usulanAwal.id, data, { pengguna })
        : await kirimUsulanOpd(data, { pengguna })
      onBerhasil(hasil)
    } catch (kesalahan) {
      setGalatUmum(kesalahan.message || 'Usulan gagal dikirim. Coba lagi.')
    } finally {
      setMengirim(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <div className="rounded-xl border border-line bg-surface-muted/40 p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
          <Lock className="size-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
          Identitas pengusul diisi otomatis dari akun dan tidak dapat diubah.
        </p>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="opd-nama-pengusul" className="mb-1.5 block text-sm font-semibold text-ink">
              Nama pengusul
            </label>
            <input
              id="opd-nama-pengusul"
              type="text"
              value={pengguna?.nama ?? ''}
              readOnly
              disabled
              className={KELAS_TERKUNCI}
            />
          </div>
          <div>
            <label htmlFor="opd-instansi" className="mb-1.5 block text-sm font-semibold text-ink">
              Instansi/dinas
            </label>
            <input
              id="opd-instansi"
              type="text"
              value={pengguna?.opdNama ?? ''}
              readOnly
              disabled
              className={KELAS_TERKUNCI}
            />
          </div>
          <div>
            <label htmlFor="opd-kontak" className="mb-1.5 block text-sm font-semibold text-ink">
              Kontak
            </label>
            <input
              id="opd-kontak"
              type="text"
              value={pengguna?.email ?? ''}
              readOnly
              disabled
              className={KELAS_TERKUNCI}
            />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="opd-usulan" className="mb-1.5 block text-sm font-semibold text-ink">
          Usulan <span className="text-accent">*</span>
        </label>
        <textarea
          id="opd-usulan"
          rows={4}
          maxLength={BATAS_USULAN}
          value={nilai.usulan}
          onChange={ubah('usulan')}
          aria-invalid={Boolean(galat.usulan)}
          aria-describedby="opd-usulan-hitung"
          placeholder="Tuliskan usulan kajian yang diajukan OPD Anda."
          className={KELAS_INPUT}
        />
        <p id="opd-usulan-hitung" className="mt-1.5 text-xs text-ink-muted">
          {nilai.usulan.trim().length}/{BATAS_USULAN} karakter
        </p>
        {galat.usulan && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.usulan}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="opd-permasalahan" className="mb-1.5 block text-sm font-semibold text-ink">
          Permasalahan <span className="text-accent">*</span>
        </label>
        <textarea
          id="opd-permasalahan"
          rows={4}
          maxLength={BATAS_PERMASALAHAN}
          value={nilai.permasalahan}
          onChange={ubah('permasalahan')}
          aria-invalid={Boolean(galat.permasalahan)}
          aria-describedby="opd-permasalahan-hitung"
          placeholder="Jelaskan permasalahan yang melatarbelakangi usulan ini."
          className={KELAS_INPUT}
        />
        <p id="opd-permasalahan-hitung" className="mt-1.5 text-xs text-ink-muted">
          {nilai.permasalahan.trim().length}/{BATAS_PERMASALAHAN} karakter
        </p>
        {galat.permasalahan && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.permasalahan}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="opd-sektor" className="mb-1.5 block text-sm font-semibold text-ink">
          Sektor <span className="text-xs font-normal text-ink-muted">(opsional)</span>
        </label>
        <select
          id="opd-sektor"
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

      {galatUmum && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
        >
          {galatUmum}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-ink-muted">
          {modeUbah
            ? 'Perubahan hanya dapat dilakukan selama status usulan masih Baru.'
            : 'Usulan baru berstatus Baru dan dapat diubah atau dibatalkan sebelum ditinjau.'}
        </p>
        <Button type="submit" Ikon={modeUbah ? Save : Send} disabled={mengirim}>
          {mengirim
            ? 'Menyimpan…'
            : modeUbah
              ? 'Simpan Perubahan'
              : 'Kirim Usulan'}
        </Button>
      </div>
    </form>
  )
}

export default function AjukanUsulan() {
  const { id } = useParams()
  const modeUbah = Boolean(id)
  const navigate = useNavigate()
  const { pengguna } = useAuth()
  const [hasil, setHasil] = useState(null)

  const { data, memuat, galat } = useMuatData(async () => {
    const [sektor, pengaturan, usulan] = await Promise.all([
      daftarSektor({ aktif: true }),
      ambilPengaturan(),
      modeUbah ? detailUsulanOpd(id, { pengguna }) : Promise.resolve(null),
    ])
    return { sektor, pengaturan, usulan }
  }, [id, modeUbah, pengguna?.peran, pengguna?.email, pengguna?.opd])

  const TautanKembali = (
    <Link
      to="/opd/usulan-saya"
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
    >
      <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
      Kembali ke Usulan Saya
    </Link>
  )

  const judul = modeUbah ? 'Ubah usulan kajian' : 'Ajukan usulan kajian'

  if (memuat) {
    return (
      <>
        <PageHeader label="Usulan Saya" judul={judul} aksi={TautanKembali} />
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat formulir usulan…
        </div>
      </>
    )
  }

  if (galat) {
    return (
      <>
        <PageHeader label="Usulan Saya" judul={judul} aksi={TautanKembali} />
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {galat.message || 'Formulir usulan gagal dimuat. Coba muat ulang halaman.'}
        </div>
      </>
    )
  }

  if (hasil) {
    return (
      <>
        <PageHeader label="Usulan Saya" judul={judul} aksi={TautanKembali} />
        <div
          role="status"
          className="rounded-card border border-emerald-500/30 bg-emerald-500/10 p-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 size-5 shrink-0 text-emerald-600"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-bold text-ink">
                Usulan berhasil dikirim
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                Simpan kode usulan berikut. Status dan tanggapan Balitbang dapat
                dilihat di halaman Usulan Saya.
              </p>
              <p className="mt-3 inline-flex rounded-xl border border-line bg-surface px-4 py-2 text-lg font-bold tracking-wide text-ink">
                {hasil.kode}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => navigate('/opd/usulan-saya')}>
              Kembali ke Usulan Saya
            </Button>
            <Button varian="kedua" onClick={() => setHasil(null)}>
              Ajukan usulan lain
            </Button>
          </div>
        </div>
      </>
    )
  }

  if (modeUbah && !data?.usulan) {
    return (
      <>
        <PageHeader label="Usulan Saya" judul={judul} aksi={TautanKembali} />
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Usulan tidak ditemukan"
            keterangan="Usulan ini bukan milik OPD Anda atau sudah dibatalkan."
          />
        </div>
      </>
    )
  }

  if (modeUbah && data.usulan.status !== 'baru') {
    return (
      <>
        <PageHeader label="Usulan Saya" judul={judul} aksi={TautanKembali} />
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Usulan sudah ditinjau"
            keterangan={`Usulan ${data.usulan.kode} sudah berstatus ${data.usulan.statusLabel} sehingga hanya dapat dibaca.`}
          />
        </div>
      </>
    )
  }

  const berhasil = (output) => {
    if (modeUbah) {
      navigate('/opd/usulan-saya', {
        state: {
          notifikasi: {
            jenis: 'sukses',
            teks: `Perubahan usulan ${output.kode} tersimpan.`,
          },
        },
      })
      return
    }
    setHasil(output)
  }

  return (
    <>
      <PageHeader
        label="Usulan Saya"
        judul={judul}
        keterangan={
          modeUbah
            ? `Perbarui usulan ${data.usulan.kode}. Perubahan hanya dapat dilakukan selama status masih Baru.`
            : 'Isi usulan kajian untuk OPD Anda. Nama, instansi, dan kontak diisi otomatis dari akun.'
        }
        aksi={TautanKembali}
      />
      <div className="max-w-3xl rounded-card border border-line bg-surface p-5 sm:p-6">
        <FormUsulanOpd
          key={modeUbah ? data.usulan.id : 'baru'}
          pengguna={pengguna}
          opsiSektor={data?.sektor ?? []}
          pengaturan={data?.pengaturan}
          usulanAwal={modeUbah ? data.usulan : null}
          modeUbah={modeUbah}
          onBerhasil={berhasil}
        />
      </div>
    </>
  )
}
