import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import Button from '../ui/Button'
import { BATAS_PERMASALAHAN } from '../../services/usulanService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

export default function FormMintaTanggapanUlang({ onSimpan, onBatal }) {
  const [catatan, setCatatan] = useState('')
  const [galat, setGalat] = useState({})
  const [proses, setProses] = useState(false)

  const kirim = async (event) => {
    event.preventDefault()
    const galatBaru = {}
    if (!catatan.trim()) {
      galatBaru.catatan = 'Catatan permintaan tanggapan wajib diisi.'
    } else if (catatan.trim().length < 5) {
      galatBaru.catatan = 'Catatan permintaan tanggapan minimal 5 karakter.'
    }
    setGalat(galatBaru)
    if (Object.keys(galatBaru).length > 0) return

    setProses(true)
    try {
      await onSimpan({ catatan })
    } catch (kesalahan) {
      setGalat({ umum: kesalahan.message || 'Permintaan gagal dikirim.' })
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <div>
        <label
          htmlFor="minta-ulang-catatan"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Catatan permintaan tanggapan <span className="text-accent">*</span>
        </label>
        <textarea
          id="minta-ulang-catatan"
          rows={4}
          maxLength={BATAS_PERMASALAHAN}
          value={catatan}
          onChange={(event) => {
            setCatatan(event.target.value)
            setGalat((sebelumnya) => ({
              ...sebelumnya,
              catatan: undefined,
              umum: undefined,
            }))
          }}
          aria-invalid={Boolean(galat.catatan)}
          aria-describedby="minta-ulang-catatan-bantuan"
          placeholder="Jelaskan tanggapan ulang atau informasi tambahan yang diperlukan dari OPD."
          className={KELAS_INPUT}
        />
        <p id="minta-ulang-catatan-bantuan" className="mt-1.5 text-xs text-ink-muted">
          {catatan.trim().length}/{BATAS_PERMASALAHAN} karakter. Status usulan
          kembali menjadi Diteruskan ke OPD.
        </p>
        {galat.catatan && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.catatan}
          </p>
        )}
      </div>

      {galat.umum && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
        >
          {galat.umum}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        {onBatal && (
          <Button varian="kedua" onClick={onBatal} disabled={proses}>
            Batal
          </Button>
        )}
        <Button type="submit" Ikon={RotateCcw} disabled={proses}>
          {proses ? 'Menyimpan…' : 'Minta Tanggapan Ulang'}
        </Button>
      </div>
    </form>
  )
}
