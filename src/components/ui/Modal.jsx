import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Modal({
  terbuka,
  onTutup,
  judul,
  keterangan,
  children,
  aksi,
  lebar = 'max-w-lg',
}) {
  const panelRef = useRef(null)
  const fokusSebelumnya = useRef(null)
  // Simpan callback terbaru di ref agar effect fokus tidak dijalankan ulang
  // setiap render induk. Tanpa ini, perubahan state ketikan pada textarea
  // membuat modal mengambil alih fokus dan ketikan terputus.
  const onTutupRef = useRef(onTutup)

  useEffect(() => {
    onTutupRef.current = onTutup
  })

  useEffect(() => {
    if (!terbuka) return undefined

    fokusSebelumnya.current = document.activeElement
    panelRef.current?.focus()

    const tanganiTombol = (event) => {
      if (event.key === 'Escape') onTutupRef.current?.()
    }
    document.addEventListener('keydown', tanganiTombol)
    const overflowSebelumnya = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', tanganiTombol)
      document.body.style.overflow = overflowSebelumnya
      fokusSebelumnya.current?.focus?.()
    }
  }, [terbuka])

  if (!terbuka) return null

  return (
    <div className="fixed inset-0 z-50 grid place-items-center px-4 py-8">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onTutup}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-modal"
        tabIndex={-1}
        className={`relative w-full ${lebar} max-h-[calc(100vh-4rem)] overflow-y-auto rounded-card border border-line bg-surface p-6 shadow-2xl focus:outline-none`}
      >
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup dialog"
          className="absolute right-4 top-4 grid size-8 place-items-center rounded-full text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <h2 id="judul-modal" className="pr-10 text-lg font-bold text-ink">
          {judul}
        </h2>
        {keterangan && (
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{keterangan}</p>
        )}

        {children && <div className="mt-5">{children}</div>}

        {aksi && (
          <div className="mt-6 flex flex-wrap justify-end gap-2">{aksi}</div>
        )}
      </div>
    </div>
  )
}
