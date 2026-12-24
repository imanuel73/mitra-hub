import { useId, useRef, useState } from 'react'
import { FileText, Upload, X } from 'lucide-react'

export function ukuranBerkas(bytes) {
  if (!bytes && bytes !== 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function UnggahBerkas({
  label = 'Berkas dokumen',
  keterangan,
  terima = '.pdf,.doc,.docx',
  ukuranMaksMB = 25,
  berkas = null,
  onPilih,
  onHapus,
}) {
  const id = useId()
  const inputRef = useRef(null)
  const [seret, setSeret] = useState(false)
  const [galat, setGalat] = useState('')

  const periksaBerkas = (file) => {
    if (!file) return
    const ekstensi = terima.split(',').map((bagian) => bagian.trim().toLowerCase())
    const nama = file.name.toLowerCase()
    if (ekstensi.length && !ekstensi.some((jenis) => nama.endsWith(jenis.replace('*', '')))) {
      setGalat(`Format berkas harus ${terima.replaceAll(',', ', ')}.`)
      return
    }
    if (ukuranMaksMB && file.size > ukuranMaksMB * 1024 * 1024) {
      setGalat(`Ukuran berkas melebihi batas ${ukuranMaksMB} MB.`)
      return
    }
    setGalat('')
    onPilih?.(file)
  }

  const tanganiSeret = (event) => {
    event.preventDefault()
    setSeret(false)
    periksaBerkas(event.dataTransfer.files?.[0])
  }

  return (
    <div>
      <p className="mb-1.5 block text-sm font-semibold text-ink">{label}</p>
      <p className="mb-2 text-xs text-ink-muted">
        {keterangan ??
          `Format ${terima.replaceAll(',', ', ')}. Ukuran maksimal ${ukuranMaksMB} MB.`}
      </p>

      {berkas ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface-muted/50 p-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
            <FileText className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{berkas.name}</p>
            <p className="text-xs text-ink-muted">{ukuranBerkas(berkas.size)}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onHapus?.()
              setGalat('')
              if (inputRef.current) inputRef.current.value = ''
            }}
            aria-label={`Hapus ${berkas.name}`}
            className="grid size-8 place-items-center rounded-full text-ink-muted transition-colors hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(event) => {
            event.preventDefault()
            setSeret(true)
          }}
          onDragLeave={() => setSeret(false)}
          onDrop={tanganiSeret}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-8 text-center transition-colors ${
            seret
              ? 'border-accent bg-accent/5'
              : 'border-line bg-surface-muted/40 hover:border-accent/60 hover:bg-accent/5'
          }`}
        >
          <span className="grid size-10 place-items-center rounded-xl bg-surface text-accent shadow-sm">
            <Upload className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="mt-3 text-sm font-semibold text-ink">
            Tarik berkas ke sini atau klik untuk memilih
          </span>
          <span className="mt-1 text-xs text-ink-muted">
            Berkas disimpan di peramban untuk pengembangan (belum dikirim ke server).
          </span>
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={terima}
            className="sr-only"
            onChange={(event) => periksaBerkas(event.target.files?.[0])}
          />
        </label>
      )}

      {galat && (
        <p role="alert" className="mt-2 text-xs font-semibold text-red-600 dark:text-red-400">
          {galat}
        </p>
      )}
    </div>
  )
}
