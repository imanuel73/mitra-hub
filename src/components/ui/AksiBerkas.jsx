import { useEffect, useRef, useState } from 'react'
import { Download, Eye } from 'lucide-react'
import Button from './Button'
import ModalPratinjauBerkas from './ModalPratinjauBerkas'
import { ukuranBerkas } from './UnggahBerkas'
import {
  ambilBerkas,
  berkasBisaDilihat,
  izinBerkasDokumen,
  izinBerkasSurat,
  labelFormatBerkas,
  metadataBerkasDokumen,
  metadataBerkasSurat,
} from '../../services/berkasService'

/**
 * Tombol Pratinjau dan Unduh yang memakai fungsi pusat berkasService.
 * Tombol hanya tampil bila pengguna berhak. Pratinjau PDF tampil di modal
 * dengan pemutar bawaan peramban; format lain hanya dapat diunduh.
 */
export default function AksiBerkas({
  jenis = 'dokumen',
  sumber,
  pengguna = null,
  ukuran = 'sedang',
  varianPratinjau = 'kedua',
  varianUnduh = 'utama',
  labelPratinjau = 'Pratinjau',
  labelUnduh = 'Unduh',
  tampilkanInfo = false,
  tampilkanKeterangan = false,
  onPesan,
  className = '',
}) {
  const [proses, setProses] = useState(null)
  const [pesanLokal, setPesanLokal] = useState(null)
  const [pratinjau, setPratinjau] = useState(null)
  const urlRef = useRef(null)

  useEffect(
    () => () => {
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current)
        urlRef.current = null
      }
    },
    [],
  )

  const meta =
    jenis === 'surat_usulan'
      ? metadataBerkasSurat(sumber)
      : metadataBerkasDokumen(sumber)
  const izinPratinjau =
    jenis === 'surat_usulan'
      ? izinBerkasSurat(sumber, pengguna, 'pratinjau')
      : izinBerkasDokumen(sumber, pengguna, 'pratinjau')
  const izinUnduh =
    jenis === 'surat_usulan'
      ? izinBerkasSurat(sumber, pengguna, 'unduh')
      : izinBerkasDokumen(sumber, pengguna, 'unduh')

  if (!meta) return null

  const bisaDilihat = berkasBisaDilihat(meta)
  const adaPratinjau = Boolean(bisaDilihat && izinPratinjau.boleh)
  const adaUnduh = Boolean(izinUnduh.boleh)
  const catatanIzin = !izinPratinjau.boleh
    ? izinPratinjau.alasan || 'File memerlukan izin'
    : !izinUnduh.boleh
      ? izinUnduh.alasan || 'File memerlukan izin'
      : ''
  const infoFormat =
    !bisaDilihat && (izinPratinjau.boleh || izinUnduh.boleh)
      ? `Pratinjau tidak tersedia untuk format ${labelFormatBerkas(meta)}. Gunakan tombol Unduh untuk membuka berkas.`
      : ''

  const sampaikan = (jenisPesan, teks) => {
    setPesanLokal(null)
    if (onPesan) onPesan({ jenis: jenisPesan, teks })
    else setPesanLokal({ jenis: jenisPesan, teks })
  }

  const tutupPratinjau = () => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current)
      urlRef.current = null
    }
    setPratinjau(null)
  }

  const bukaPratinjau = async () => {
    if (proses) return
    if (!bisaDilihat) {
      sampaikan(
        'info',
        `Pratinjau tidak tersedia untuk format ${labelFormatBerkas(meta)}. Gunakan tombol Unduh untuk membuka berkas.`,
      )
      return
    }
    setProses('pratinjau')
    try {
      const hasil = await ambilBerkas(sumber.id, 'pratinjau', {
        pengguna,
        jenis,
      })
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
      const url = URL.createObjectURL(hasil.blob)
      urlRef.current = url
      setPratinjau({ ...hasil, url })
    } catch (kesalahan) {
      sampaikan('galat', kesalahan?.message || 'Berkas gagal dibuka.')
    } finally {
      setProses(null)
    }
  }

  const unduhBerkas = async () => {
    if (proses) return
    setProses('unduh')
    try {
      const hasil = await ambilBerkas(sumber.id, 'unduh', {
        pengguna,
        jenis,
      })
      if (typeof document === 'undefined' || typeof URL === 'undefined') {
        throw new Error('Unduhan tidak didukung di peramban ini.')
      }
      const url = URL.createObjectURL(hasil.blob)
      const tautan = document.createElement('a')
      tautan.href = url
      tautan.download = hasil.nama
      document.body.appendChild(tautan)
      tautan.click()
      document.body.removeChild(tautan)
      setTimeout(() => URL.revokeObjectURL(url), 1500)
    } catch (kesalahan) {
      sampaikan('galat', kesalahan?.message || 'Berkas gagal diunduh.')
    } finally {
      setProses(null)
    }
  }

  const warnaPesan =
    pesanLokal?.jenis === 'galat'
      ? 'text-red-600 dark:text-red-400'
      : 'text-ink-muted'

  return (
    <>
      <div className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
        {tampilkanInfo && (
          <span className="basis-full text-[11px] leading-snug text-ink-muted">
            {meta.nama} · {labelFormatBerkas(meta)} · {ukuranBerkas(meta.ukuran)}
            {meta.contoh ? ' · berkas contoh' : ''}
          </span>
        )}
        {adaPratinjau && (
          <Button
            varian={varianPratinjau}
            ukuran={ukuran}
            Ikon={Eye}
            onClick={bukaPratinjau}
            disabled={Boolean(proses)}
            aria-label={`Pratinjau ${meta.nama}`}
          >
            {proses === 'pratinjau' ? 'Memuat…' : labelPratinjau}
          </Button>
        )}
        {adaUnduh && (
          <Button
            varian={varianUnduh}
            ukuran={ukuran}
            Ikon={Download}
            onClick={unduhBerkas}
            disabled={Boolean(proses)}
            aria-label={`Unduh ${meta.nama}`}
          >
            {proses === 'unduh' ? 'Memuat…' : labelUnduh}
          </Button>
        )}
        {infoFormat && (
          <span
            role="status"
            className="basis-full text-[11px] leading-snug text-ink-muted"
          >
            {infoFormat}
          </span>
        )}
        {tampilkanKeterangan && catatanIzin && (
          <span className="basis-full text-[11px] leading-snug text-ink-muted">
            {catatanIzin}
          </span>
        )}
        {pesanLokal && (
          <span
            role={pesanLokal.jenis === 'galat' ? 'alert' : 'status'}
            className={`basis-full text-[11px] font-semibold leading-snug ${warnaPesan}`}
          >
            {pesanLokal.teks}
          </span>
        )}
      </div>
      <ModalPratinjauBerkas
        terbuka={Boolean(pratinjau)}
        onTutup={tutupPratinjau}
        berkas={pratinjau}
      />
    </>
  )
}
