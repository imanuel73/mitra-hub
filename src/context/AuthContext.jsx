import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { cariAkunContoh } from '../constants/pengguna'
import { PERAN } from '../constants/peran'

const KUNCI_SESI = 'mitra-hub-sesi'
const AuthContext = createContext(null)

function bacaSesi() {
  if (typeof window === 'undefined') return null
  try {
    const mentah = window.localStorage.getItem(KUNCI_SESI)
    if (!mentah) return null
    const data = JSON.parse(mentah)
    if (!data || !peranValid(data.peran)) return null
    return data
  } catch {
    return null
  }
}

function peranValid(peran) {
  return Boolean(PERAN[peran])
}

export function AuthProvider({ children }) {
  const [pengguna, setPengguna] = useState(bacaSesi)

  useEffect(() => {
    if (pengguna) {
      window.localStorage.setItem(KUNCI_SESI, JSON.stringify(pengguna))
    } else {
      window.localStorage.removeItem(KUNCI_SESI)
    }
  }, [pengguna])

  const masuk = useCallback(({ email, kataSandi }) => {
    const akun = cariAkunContoh(email)

    if (!email || !kataSandi) {
      return { berhasil: false, pesan: 'Email dan kata sandi wajib diisi.' }
    }
    if (!akun || akun.kataSandi !== kataSandi) {
      return {
        berhasil: false,
        pesan: 'Email atau kata sandi tidak cocok. Periksa kembali data Anda.',
      }
    }

    const sesi = {
      email: akun.email,
      nama: akun.nama,
      peran: akun.peran,
      opd: akun.opd ?? null,
    }
    setPengguna(sesi)
    return { berhasil: true, pengguna: sesi }
  }, [])

  const keluar = useCallback(() => setPengguna(null), [])

  const nilai = useMemo(
    () => ({
      pengguna,
      peran: pengguna ? PERAN[pengguna.peran] : null,
      sudahMasuk: Boolean(pengguna),
      masuk,
      keluar,
    }),
    [pengguna, masuk, keluar],
  )

  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const konteks = useContext(AuthContext)
  if (!konteks) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider')
  }
  return konteks
}
