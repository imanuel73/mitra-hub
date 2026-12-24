import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import Button from '../ui/Button'
import {
  DAFTAR_STATUS_AKHIR_USULAN,
  STATUS_AKHIR_USULAN,
} from '../../constants/statusUsulan'
import { BATAS_PERMASALAHAN } from '../../services/usulanService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

export default function FormTutupUsulan({ onSimpan, onBatal }) {
  const [status, setStatus] = useState(STATUS_AKHIR_USULAN[0])
  const [tanggapanAkhir, setTanggapanAkhir] = useState('')
  const [galat, setGalat] = useState({})
  const [proses, setProses] = useState(false)

  const kirim = async (event) => {
    event.preventDefault()
    const galatBaru = {}
    if (!STATUS_AKHIR_USULAN.includes(status)) {
      galatBaru.status = 'Status akhir wajib dipilih.'
    }
    if (!tanggapanAkhir.trim()) {
      galatBaru.tanggapanAkhir = 'Tanggapan akhir wajib diisi.'
    } else if (tanggapanAkhir.trim().length < 5) {
      galatBaru.tanggapanAkhir = 'Tanggapan akhir minimal 5 karakter.'
    }
    setGalat(galatBaru)
    if (Object.keys(galatBaru).length > 0) return

    setProses(true)
    try {
      await onSimpan({ status, tanggapanAkhir })
    } catch (kesalahan) {
      setGalat({ umum: kesalahan.message || 'Usulan gagal ditutup.' })
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <div>
        <label
          htmlFor="tutup-status-akhir"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Status akhir <span className="text-accent">*</span>
        </label>
        <select
          id="tutup-status-akhir"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value)
            setGalat((sebelumnya) => ({
              ...sebelumnya,
              status: undefined,
              umum: undefined,
            }))
          }}
          aria-invalid={Boolean(galat.status)}
          className={KELAS_INPUT}
        >
          {DAFTAR_STATUS_AKHIR_USULAN.map((item) => (
            <option key={item.kunci} value={item.kunci}>
              {item.label}
            </option>
          ))}
        </select>
        {galat.status && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.status}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="tutup-tanggapan-akhir"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Tanggapan akhir <span className="text-accent">*</span>
        </label>
        <textarea
          id="tutup-tanggapan-akhir"
          rows={5}
          maxLength={BATAS_PERMASALAHAN}
          value={tanggapanAkhir}
          onChange={(event) => {
            setTanggapanAkhir(event.target.value)
            setGalat((sebelumnya) => ({
              ...sebelumnya,
              tanggapanAkhir: undefined,
              umum: undefined,
            }))
          }}
          aria-invalid={Boolean(galat.tanggapanAkhir)}
          aria-describedby="tutup-tanggapan-akhir-bantuan"
          placeholder="Tuliskan tanggapan akhir yang akan terlihat oleh pengusul saat cek status."
          className={KELAS_INPUT}
        />
        <p id="tutup-tanggapan-akhir-bantuan" className="mt-1.5 text-xs text-ink-muted">
          {tanggapanAkhir.trim().length}/{BATAS_PERMASALAHAN} karakter.
          Tanggapan akhir terlihat oleh pengusul. Tanggapan OPD tidak otomatis
          terlihat oleh tamu.
        </p>
        {galat.tanggapanAkhir && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.tanggapanAkhir}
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
        <Button type="submit" Ikon={CheckCircle2} disabled={proses}>
          {proses ? 'Menyimpan…' : 'Tutup Usulan'}
        </Button>
      </div>
    </form>
  )
}
