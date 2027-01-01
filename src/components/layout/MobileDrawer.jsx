import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function MobileDrawer({ terbuka, onTutup, children }) {
  useEffect(() => {
    if (!terbuka) return undefined

    const tanganiTombol = (event) => {
      if (event.key === 'Escape') onTutup()
    }
    document.addEventListener('keydown', tanganiTombol)
    const overflowSebelumnya = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', tanganiTombol)
      document.body.style.overflow = overflowSebelumnya
    }
  }, [terbuka, onTutup])

  if (!terbuka) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onTutup}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu navigasi"
        className="absolute inset-y-0 left-0 w-[18rem] max-w-[85%] overflow-y-auto bg-sidebar shadow-2xl"
      >
        <button
          type="button"
          onClick={onTutup}
          className="absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-full text-on-dark-muted transition-colors hover:bg-sidebar-surface hover:text-on-dark focus-visible:outline-on-dark"
          aria-label="Tutup menu navigasi"
        >
          <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  )
}
