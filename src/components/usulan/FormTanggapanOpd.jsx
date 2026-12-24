import { useState } from 'react'
import { Save } from 'lucide-react'
import Button from '../ui/Button'
import {
  DAFTAR_REKOMENDASI_OPD,
  REKOMENDASI_WAJIB_ALASAN,
} from '../../constants/statusUsulan'
import { BATAS_PERMASALAHAN } from '../../services/usulanService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

export default function FormTanggapanOpd({ tanggapanAwal = null, onSimpan }) {
  const sudahAda = Boolean(tanggapanAwal)
  const [teks, setTeks] = useState(tanggapanAwal?.teks ?? '')
  const [rekomendasi, setRekomendasi] = useState(tanggapanAwal?.rekomendasi ?? '')
  const [alasan, setAlasan] = useState(tanggapanAwal?.alasan ?? '')
  const [galat, setGalat] = useState({})
  const [proses, setProses] = useState(false)

  const kirim = async (event) => {
    event.preventDefault()
    const galatBaru = {}
    if (!teks.trim()) {
      galatBaru.teks = 'Teks tanggapan wajib diisi.'
    }
    if (!rekomendasi) {
      galatBaru.rekomendasi = 'Rekomendasi wajib dipilih.'
    } else if (rekomendasi === REKOMENDASI_WAJIB_ALASAN && !alasan.trim()) {
      galatBaru.alasan = 'Alasan wajib diisi bila memilih Tidak Dapat Ditindaklanjuti.'
    }
    setGalat(galatBaru)
    if (Object.keys(galatBaru).length > 0) return

    setProses(true)
    try {
      await onSimpan({ teks, rekomendasi, alasan })
    } catch (kesalahan) {
      setGalat({ umum: kesalahan.message || 'Tanggapan gagal disimpan.' })
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <div>
        <label
          htmlFor="opd-tanggapan-teks"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Teks tanggapan <span className="text-accent">*</span>
        </label>
        <textarea
          id="opd-tanggapan-teks"
          rows={5}
          maxLength={BATAS_PERMASALAHAN}
          value={teks}
          onChange={(event) => {
            setTeks(event.target.value)
            setGalat((sebelumnya) => ({
              ...sebelumnya,
              teks: undefined,
              umum: undefined,
            }))
          }}
          aria-invalid={Boolean(galat.teks)}
          aria-describedby="opd-tanggapan-teks-bantuan"
          placeholder="Tuliskan tanggapan OPD atas usulan ini."
          className={KELAS_INPUT}
        />
        <p id="opd-tanggapan-teks-bantuan" className="mt-1.5 text-xs text-ink-muted">
          {teks.trim().length}/{BATAS_PERMASALAHAN} karakter. Tanggapan OPD
          terlihat oleh Admin Balitbang dan tidak otomatis terlihat oleh tamu.
        </p>
        {galat.teks && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.teks}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="opd-tanggapan-rekomendasi"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Rekomendasi <span className="text-accent">*</span>
        </label>
        <select
          id="opd-tanggapan-rekomendasi"
          value={rekomendasi}
          onChange={(event) => {
            setRekomendasi(event.target.value)
            setGalat((sebelumnya) => ({
              ...sebelumnya,
              rekomendasi: undefined,
              alasan: undefined,
              umum: undefined,
            }))
          }}
          aria-invalid={Boolean(galat.rekomendasi)}
          className={KELAS_INPUT}
        >
          <option value="">Pilih rekomendasi</option>
          {DAFTAR_REKOMENDASI_OPD.map((item) => (
            <option key={item.kunci} value={item.kunci}>
              {item.label}
            </option>
          ))}
        </select>
        {galat.rekomendasi && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.rekomendasi}
          </p>
        )}
      </div>

      {rekomendasi === REKOMENDASI_WAJIB_ALASAN && (
        <div>
          <label
            htmlFor="opd-tanggapan-alasan"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Alasan <span className="text-accent">*</span>
          </label>
          <textarea
            id="opd-tanggapan-alasan"
            rows={3}
            maxLength={BATAS_PERMASALAHAN}
            value={alasan}
            onChange={(event) => {
              setAlasan(event.target.value)
              setGalat((sebelumnya) => ({
                ...sebelumnya,
                alasan: undefined,
                umum: undefined,
              }))
            }}
            aria-invalid={Boolean(galat.alasan)}
            placeholder="Jelaskan alasan usulan tidak dapat ditindaklanjuti."
            className={KELAS_INPUT}
          />
          {galat.alasan && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
              {galat.alasan}
            </p>
          )}
        </div>
      )}

      {galat.umum && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
        >
          {galat.umum}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] text-ink-muted">
          Tanggapan dapat diubah selama Admin Balitbang belum menutup usulan.
        </p>
        <Button type="submit" Ikon={Save} disabled={proses}>
          {proses
            ? 'Menyimpan…'
            : sudahAda
              ? 'Perbarui Tanggapan'
              : 'Simpan Tanggapan'}
        </Button>
      </div>
    </form>
  )
}
