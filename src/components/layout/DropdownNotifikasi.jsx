import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import useNotifikasi from '../../hooks/useNotifikasi'
import { formatWaktuRelatif } from '../../utils/tanggal'

export default function DropdownNotifikasi() {
  const { pengguna } = useAuth()
  const navigate = useNavigate()
  const { belumDibaca, terbaru, tandaiSatu, tandaiSemua } = useNotifikasi()
  const [terbuka, setTerbuka] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!terbuka) return undefined
    const tanganiKlik = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setTerbuka(false)
    }
    const tanganiTombol = (event) => {
      if (event.key === 'Escape') setTerbuka(false)
    }
    document.addEventListener('mousedown', tanganiKlik)
    document.addEventListener('keydown', tanganiTombol)
    return () => {
      document.removeEventListener('mousedown', tanganiKlik)
      document.removeEventListener('keydown', tanganiTombol)
    }
  }, [terbuka])

  if (!pengguna) return null

  const bukaNotifikasi = async (item) => {
    setTerbuka(false)
    if (!item.sudah_dibaca) await tandaiSatu(item.id)
    if (item.tautan) navigate(item.tautan)
    else navigate('/notifikasi')
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setTerbuka((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={terbuka}
        aria-controls="dropdown-notifikasi"
        aria-label="Notifikasi"
        className="relative grid size-9 shrink-0 place-items-center rounded-full text-on-dark-muted transition-colors hover:bg-sidebar-surface hover:text-on-dark focus-visible:outline-on-dark"
      >
        <Bell className="size-4" strokeWidth={1.75} aria-hidden="true" />
        {belumDibaca > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-[1.1rem] place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white">
            {belumDibaca > 99 ? '99+' : belumDibaca}
          </span>
        )}
      </button>

      {terbuka && (
        <div
          id="dropdown-notifikasi"
          role="menu"
          aria-label="Notifikasi"
          className="absolute right-0 top-full z-40 mt-2 w-80 overflow-hidden rounded-xl border border-sidebar-line bg-sidebar-surface shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-sidebar-line px-3 py-2">
            <p className="text-xs font-semibold text-on-dark">Notifikasi</p>
            <button
              type="button"
              onClick={async () => {
                await tandaiSemua()
              }}
              className="text-[11px] font-semibold text-accent hover:underline"
            >
              Tandai semua dibaca
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {terbaru.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-on-dark-muted">
                Belum ada notifikasi.
              </p>
            ) : (
              terbaru.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => bukaNotifikasi(item)}
                  className="flex w-full items-start gap-2 border-b border-sidebar-line px-3 py-2 text-left transition-colors hover:bg-sidebar"
                >
                  <span
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${
                      item.sudah_dibaca ? 'bg-transparent' : 'bg-accent'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-on-dark">
                      {item.judul}
                    </span>
                    <span className="block text-[11px] text-on-dark-muted">
                      {item.pesan}
                    </span>
                    <span className="block text-[10px] text-on-dark-muted/70">
                      {formatWaktuRelatif(item.dibuat_pada)}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>

          <div className="border-t border-sidebar-line px-3 py-2 text-center">
            <Link
              to="/notifikasi"
              onClick={() => setTerbuka(false)}
              className="text-[11px] font-semibold text-accent hover:underline"
            >
              Lihat semua
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}