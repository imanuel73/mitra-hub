import { useState } from 'react'
import { Send } from 'lucide-react'
import Button from '../ui/Button'
import { BATAS_PERMASALAHAN } from '../../services/usulanService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

export default function FormTeruskanUsulan({
  opsiOpd = [],
  opdAwal = '',
  onSimpan,
  onBatal,
}) {
  const [opdTujuan, setOpdTujuan] = useState(opdAwal ?? '')
  const [catatan, setCatatan] = useState('')
  const [galat, setGalat] = useState({})
  const [proses, setProses] = useState(false)

  const kirim = async (event) => {
    event.preventDefault()
    const galatBaru = {}
    if (!opdTujuan) galatBaru.opdTujuan = 'OPD tujuan wajib dipilih.'
    if (!catatan.trim()) {
      galatBaru.catatan = 'Catatan penerusan wajib diisi.'
    } else if (catatan.trim().length < 5) {
      galatBaru.catatan = 'Catatan penerusan minimal 5 karakter.'
    }
    setGalat(galatBaru)
    if (Object.keys(galatBaru).length > 0) return

    setProses(true)
    try {
      await onSimpan({ opdTujuan, catatan })
    } catch (kesalahan) {
      setGalat({ umum: kesalahan.message || 'Usulan gagal diteruskan.' })
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <div>
        <label
          htmlFor="teruskan-opd-tujuan"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          OPD tujuan <span className="text-accent">*</span>
        </label>
        <select
          id="teruskan-opd-tujuan"
          value={opdTujuan}
          onChange={(event) => {
            setOpdTujuan(event.target.value)
            setGalat((sebelumnya) => ({
              ...sebelumnya,
              opdTujuan: undefined,
              umum: undefined,
            }))
          }}
          aria-invalid={Boolean(galat.opdTujuan)}
          className={KELAS_INPUT}
        >
          <option value="">Pilih OPD tujuan</option>
          {opsiOpd.map((item) => (
            <option key={item.nilai} value={item.nilai}>
              {item.label}
            </option>
          ))}
        </select>
        {galat.opdTujuan && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.opdTujuan}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="teruskan-catatan"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Catatan penerusan <span className="text-accent">*</span>
        </label>
        <textarea
          id="teruskan-catatan"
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
          aria-describedby="teruskan-catatan-bantuan"
          placeholder="Tuliskan catatan penerusan untuk OPD tujuan."
          className={KELAS_INPUT}
        />
        <p id="teruskan-catatan-bantuan" className="mt-1.5 text-xs text-ink-muted">
          {catatan.trim().length}/{BATAS_PERMASALAHAN} karakter. Catatan ini
          tercatat di riwayat dan terlihat oleh OPD tujuan.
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
        <Button type="submit" Ikon={Send} disabled={proses}>
          {proses ? 'Menyimpan…' : opdAwal ? 'Ganti OPD Tujuan' : 'Teruskan ke OPD'}
        </Button>
      </div>
    </form>
  )
}
