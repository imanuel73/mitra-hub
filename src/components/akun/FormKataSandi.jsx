import { useState } from 'react'
import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import Button from '../ui/Button'
import { useAuth } from '../../context/AuthContext'
import { TEKS_ATURAN_KATA_SANDI } from '../../constants/keamanan'
import { ubahKataSandi } from '../../services/penggunaService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-app py-2.5 pl-9 pr-11 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent focus:bg-surface focus:outline-none'

// Satu kolom kata sandi dengan tombol tampil/sembunyikan.
function KolomKataSandi({
  id,
  label,
  nilai,
  onUbah,
  autoComplete,
  placeholder,
}) {
  const [terlihat, setTerlihat] = useState(false)

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-ink">
        {label}
      </label>
      <div className="relative mt-1.5">
        <LockKeyhole
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <input
          id={id}
          name={id}
          type={terlihat ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={nilai}
          onChange={onUbah}
          placeholder={placeholder}
          className={KELAS_INPUT}
        />
        <button
          type="button"
          onClick={() => setTerlihat((sebelumnya) => !sebelumnya)}
          aria-label={
            terlihat ? `Sembunyikan ${label.toLowerCase()}` : `Tampilkan ${label.toLowerCase()}`
          }
          aria-pressed={terlihat}
          className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          {terlihat ? (
            <EyeOff className="size-4" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Eye className="size-4" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  )
}

// Formulir ubah kata sandi untuk halaman Ubah Kata Sandi dan Ganti Kata
// Sandi Pertama. Komponen ini tidak didefinisikan di dalam komponen lain.
export default function FormKataSandi({ onBerhasil, labelTombol = 'Simpan Kata Sandi' }) {
  const { pengguna, refreshUser } = useAuth()
  const [nilai, setNilai] = useState({
    kataSandiLama: '',
    kataSandiBaru: '',
    konfirmasiKataSandi: '',
  })
  const [galat, setGalat] = useState('')
  const [proses, setProses] = useState(false)

  const ubah = (kunci) => (event) => {
    setNilai((sebelumnya) => ({ ...sebelumnya, [kunci]: event.target.value }))
    setGalat('')
  }

  const kirim = async (event) => {
    event.preventDefault()
    if (proses) return
    setProses(true)
    setGalat('')
    try {
      await ubahKataSandi(nilai, {
        aktor: pengguna?.nama,
        peran: pengguna?.peran,
        email: pengguna?.email,
      })
      setNilai({
        kataSandiLama: '',
        kataSandiBaru: '',
        konfirmasiKataSandi: '',
      })
      refreshUser()
      onBerhasil?.()
    } catch (kesalahan) {
      setGalat(kesalahan.message)
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <KolomKataSandi
        id="kata-sandi-lama"
        label="Kata sandi lama"
        nilai={nilai.kataSandiLama}
        onUbah={ubah('kataSandiLama')}
        autoComplete="current-password"
        placeholder="Masukkan kata sandi saat ini"
      />
      <div>
        <KolomKataSandi
          id="kata-sandi-baru"
          label="Kata sandi baru"
          nilai={nilai.kataSandiBaru}
          onUbah={ubah('kataSandiBaru')}
          autoComplete="new-password"
          placeholder="Masukkan kata sandi baru"
        />
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-[11px] leading-relaxed text-ink-muted">
          {TEKS_ATURAN_KATA_SANDI.map((teks) => (
            <li key={teks}>{teks}</li>
          ))}
          <li>Konfirmasi kata sandi baru harus cocok.</li>
        </ul>
      </div>
      <KolomKataSandi
        id="kata-sandi-konfirmasi"
        label="Konfirmasi kata sandi baru"
        nilai={nilai.konfirmasiKataSandi}
        onUbah={ubah('konfirmasiKataSandi')}
        autoComplete="new-password"
        placeholder="Ulangi kata sandi baru"
      />

      {galat && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-700 dark:text-red-300"
        >
          {galat}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        <Button type="submit" disabled={proses}>
          {proses ? 'Menyimpan…' : labelTombol}
        </Button>
      </div>
    </form>
  )
}
