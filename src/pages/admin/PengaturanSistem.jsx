import { useEffect, useState } from 'react'
import { Save, ShieldCheck } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KotakCentang from '../../components/ui/KotakCentang'
import Notifikasi from '../../components/ui/Notifikasi'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import {
  JENIS_BERKAS,
  PENGATURAN_AWAL,
  terimaBerkas,
} from '../../constants/pengaturan'
import {
  UKURAN_MAKS_MB,
  UKURAN_MIN_MB,
  ambilPengaturan,
  simpanPengaturan,
} from '../../services/pengaturanService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

function buatAktor(pengguna) {
  return { aktor: pengguna?.nama, peran: pengguna?.peran, email: pengguna?.email }
}

function FormPengaturan({ awal, onSimpan }) {
  const [nilai, setNilai] = useState({
    jenisFileDiizinkan: awal?.jenisFileDiizinkan ?? PENGATURAN_AWAL.jenisFileDiizinkan,
    ukuranMaksMB: String(awal?.ukuranMaksMB ?? PENGATURAN_AWAL.ukuranMaksMB),
    izinUnduhDefault: Boolean(awal?.izinUnduhDefault),
  })
  const [proses, setProses] = useState(false)

  useEffect(() => {
    if (!awal) return
    setNilai({
      jenisFileDiizinkan: awal.jenisFileDiizinkan,
      ukuranMaksMB: String(awal.ukuranMaksMB),
      izinUnduhDefault: Boolean(awal.izinUnduhDefault),
    })
  }, [awal])

  const alihkanJenis = (kunci, dicentang) => {
    setNilai((sebelumnya) => {
      const tanpaKunci = sebelumnya.jenisFileDiizinkan.filter((item) => item !== kunci)
      return {
        ...sebelumnya,
        jenisFileDiizinkan: dicentang
          ? [...tanpaKunci, kunci]
          : tanpaKunci,
      }
    })
  }

  const kirim = async (event) => {
    event.preventDefault()
    setProses(true)
    try {
      await onSimpan({
        jenisFileDiizinkan: nilai.jenisFileDiizinkan,
        ukuranMaksMB: nilai.ukuranMaksMB,
        izinUnduhDefault: nilai.izinUnduhDefault,
      })
    } finally {
      setProses(false)
    }
  }

  // Catatan: validasi di form ini hanya untuk kenyamanan pengguna.
  // Backend asli WAJIB memvalidasi ekstensi DAN tipe konten (MIME) berkas,
  // bukan hanya nama file, serta menegakkan batas ukuran di server.
  return (
    <form onSubmit={kirim} noValidate className="space-y-5">
      <section className="rounded-card border border-line bg-surface p-5">
        <h2 className="text-sm font-bold text-ink">Jenis file yang diizinkan</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
          PDF adalah format utama publikasi dan selalu diizinkan. Pilih format lain yang
          boleh diunggah OPD.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {JENIS_BERKAS.map((jenis) => (
            <KotakCentang
              key={jenis.kunci}
              label={jenis.label}
              keterangan={jenis.keterangan}
              wajib={jenis.utama}
              dicentang={
                jenis.utama || nilai.jenisFileDiizinkan.includes(jenis.kunci)
              }
              disabled={jenis.utama}
              onUbah={(dicentang) => alihkanJenis(jenis.kunci, dicentang)}
            />
          ))}
        </div>
        <p className="mt-3 text-xs text-ink-muted">
          Ekstensi yang berlaku saat ini:{' '}
          <span className="font-semibold text-ink">
            {terimaBerkas(nilai).replaceAll(',', ', ')}
          </span>
        </p>
      </section>

      <section className="rounded-card border border-line bg-surface p-5">
        <h2 className="text-sm font-bold text-ink">Batas ukuran file</h2>
        <div className="mt-4 max-w-xs">
          <label
            htmlFor="pengaturan-ukuran"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Ukuran file maksimum (MB) <span className="text-accent">*</span>
          </label>
          <input
            id="pengaturan-ukuran"
            type="number"
            min={UKURAN_MIN_MB}
            max={UKURAN_MAKS_MB}
            step={1}
            value={nilai.ukuranMaksMB}
            onChange={(event) =>
              setNilai((sebelumnya) => ({
                ...sebelumnya,
                ukuranMaksMB: event.target.value,
              }))
            }
            className={KELAS_INPUT}
          />
          <p className="mt-1.5 text-xs text-ink-muted">
            Nilai {UKURAN_MIN_MB} sampai {UKURAN_MAKS_MB} MB. Berlaku pada form unggah OPD.
          </p>
        </div>
      </section>

      <section className="rounded-card border border-line bg-surface p-5">
        <h2 className="text-sm font-bold text-ink">Opsi default izin unduh</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
          Nilai awal kotak centang &quot;Izinkan unduh&quot; pada form unggah kajian baru.
          OPD tetap dapat mengubahnya sebelum mengirim.
        </p>
        <div className="mt-4 max-w-md">
          <KotakCentang
            label="Izinkan unduh secara default"
            keterangan="File boleh diunduh pengguna yang berhak pada dokumen baru."
            dicentang={nilai.izinUnduhDefault}
            onUbah={(dicentang) =>
              setNilai((sebelumnya) => ({
                ...sebelumnya,
                izinUnduhDefault: dicentang,
              }))
            }
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-xs text-ink-muted">
          <ShieldCheck className="size-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
          Hanya Super Admin yang dapat mengubah pengaturan ini.
        </p>
        <Button type="submit" Ikon={Save} disabled={proses}>
          {proses ? 'Menyimpan…' : 'Simpan pengaturan'}
        </Button>
      </div>
    </form>
  )
}

export default function PengaturanSistem() {
  const { pengguna } = useAuth()
  const [versi, setVersi] = useState(0)
  const [notifikasi, setNotifikasi] = useState(null)

  const { data: pengaturan, memuat, galat } = useMuatData(
    () => ambilPengaturan(),
    [versi],
  )

  if (pengguna?.peran !== 'super_admin') {
    return (
      <>
        <PageHeader
          label="Pengaturan Sistem"
          judul="Pengaturan sistem hanya untuk Super Admin"
          keterangan="Anda tidak memiliki wewenang untuk membuka halaman ini."
        />
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Halaman pengaturan sistem hanya dapat diakses oleh Super Admin.
        </div>
      </>
    )
  }

  const simpan = async (nilai) => {
    try {
      await simpanPengaturan(nilai, buatAktor(pengguna))
      setNotifikasi({ jenis: 'sukses', teks: 'Pengaturan sistem berhasil disimpan.' })
      setVersi((sebelumnya) => sebelumnya + 1)
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
    }
  }

  return (
    <>
      <PageHeader
        label="Pengaturan Sistem"
        judul="Konfigurasi unggah dan publikasi"
        keterangan="Atur jenis file, ukuran maksimum, dan opsi default izin unduh. Nilai ini dipakai pada validasi form unggah kajian di sisi antarmuka."
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Pengaturan gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat || !pengaturan ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat pengaturan…
        </div>
      ) : (
        <FormPengaturan awal={pengaturan} onSimpan={simpan} />
      )}

      <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
        Validasi di form hanya untuk kenyamanan pengguna. Backend wajib memeriksa ekstensi
        dan tipe konten berkas, bukan hanya nama file.
      </p>
    </>
  )
}
