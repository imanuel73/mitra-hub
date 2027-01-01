import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const KUNCI_SIMPAN = 'mitra-hub-tema'
const ThemeContext = createContext(null)

function ambilTemaAwal() {
  if (typeof window === 'undefined') return 'terang'
  const tersimpan = window.localStorage.getItem(KUNCI_SIMPAN)
  return tersimpan === 'gelap' ? 'gelap' : 'terang'
}

export function ThemeProvider({ children }) {
  const [tema, setTema] = useState(ambilTemaAwal)

  useEffect(() => {
    const akar = document.documentElement
    akar.classList.toggle('dark', tema === 'gelap')
    akar.style.colorScheme = tema === 'gelap' ? 'dark' : 'light'
    window.localStorage.setItem(KUNCI_SIMPAN, tema)
  }, [tema])

  const nilai = useMemo(
    () => ({
      tema,
      modeGelap: tema === 'gelap',
      gantiTema: () => setTema((sebelumnya) => (sebelumnya === 'gelap' ? 'terang' : 'gelap')),
    }),
    [tema],
  )

  return <ThemeContext.Provider value={nilai}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const konteks = useContext(ThemeContext)
  if (!konteks) {
    throw new Error('useTheme harus dipakai di dalam ThemeProvider')
  }
  return konteks
}
