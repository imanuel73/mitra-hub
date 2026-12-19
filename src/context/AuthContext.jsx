import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { cariAkunContoh } from '../constants/pengguna'
import { PERAN } from '../constants/peran'
import {
  cariPenggunaMaster,
  getNamaOpd,
} from '../services/dataMaster'
import {
  EVENT_DATA_BERUBAH,
  KUNCI_PENYIMPANAN_CONTOH,
  muatUlangDataContoh,
} from '../services/penyimpananContoh'

const KUNCI_SESI = 'mitra-hub-sesi'
const TOKEN_TIRUAN = 'token-tiruan'
const AuthContext = createContext(null)

// Sesi hanya menyimpan id pengguna (email) dan token tiruan. Data pengguna
// (nama, peran, opd) selalu diambil ulang dari data master.
// Sesi disimpan di sessionStorage agar setiap tab dapat memakai akun berbeda;
// localStorage tetap dibaca sebagai cadangan untuk sesi format lama.
function bacaSesi() {
  if (typeof window === 'undefined') return null
  try {
    let mentah = window.sessionStorage.getItem(KUNCI_SESI)
    let sumber = 'tab'
    if (!mentah) {
      mentah = window.localStorage.getItem(KUNCI_SESI)
      sumber = 'lokal'
    }
    if (!mentah) return null
    const data = JSON.parse(mentah)
    if (!data) return null
    // Dukung sesi lama yang masih menyimpan salinan objek pengguna.
    const id = data.id ?? data.email ?? null
    if (!id) return null
    return { id, token: data.token ?? TOKEN_TIRUAN, sumber }
  } catch {
    return null
  }
}

function bangunPengguna(master, token, sumber) {
  const opd = master.opd ?? null
  return {
    id: master.email,
    email: master.email,
    nama: master.nama,
    peran: master.peran,
    opd,
    opdNama: getNamaOpd(opd),
    aktif: master.aktif !== false,
    token: token ?? TOKEN_TIRUAN,
    sumberSesi: sumber ?? 'tab',
  }
}

function sesiKePengguna(sesi) {
  if (!sesi?.id) return null
  const master = cariPenggunaMaster(sesi.id)
  if (!master || !PERAN[master.peran]) return null
  return bangunPengguna(master, sesi.token, sesi.sumber)
}

function samaPengguna(a, b) {
  if (!a || !b) return false
  return (
    a.id === b.id &&
    a.email === b.email &&
    a.nama === b.nama &&
    a.peran === b.peran &&
    a.opd === b.opd &&
    a.opdNama === b.opdNama &&
    a.aktif === b.aktif &&
    a.sumberSesi === b.sumberSesi
  )
}

function simpanSesi(pengguna) {
  const isi = JSON.stringify({
    id: pengguna.id ?? pengguna.email,
    token: pengguna.token ?? TOKEN_TIRUAN,
  })
  if (pengguna.sumberSesi === 'lokal') {
    window.localStorage.setItem(KUNCI_SESI, isi)
  } else {
    window.sessionStorage.setItem(KUNCI_SESI, isi)
    window.localStorage.removeItem(KUNCI_SESI)
  }
}

function hapusSesi() {
  window.sessionStorage.removeItem(KUNCI_SESI)
  window.localStorage.removeItem(KUNCI_SESI)
}

export function AuthProvider({ children }) {
  const [pengguna, setPengguna] = useState(() => sesiKePengguna(bacaSesi()))

  useEffect(() => {
    try {
      if (pengguna) simpanSesi(pengguna)
      else hapusSesi()
    } catch {
      // Abaikan bila penyimpanan tidak tersedia.
    }
  }, [pengguna])

  const refreshUser = useCallback(() => {
    const sesi = bacaSesi()
    if (!sesi) {
      setPengguna(null)
      return
    }
    const baru = sesiKePengguna(sesi)
    setPengguna((sebelumnya) => {
      if (!baru) return null
      if (samaPengguna(sebelumnya, baru)) return sebelumnya
      return baru
    })
  }, [])

  useEffect(() => {
    refreshUser()

    const tanganiPenyimpanan = (event) => {
      if (event.key === KUNCI_PENYIMPANAN_CONTOH || event.key === null) {
        muatUlangDataContoh()
        refreshUser()
      }
    }
    const tanganiDataBerubah = () => refreshUser()
    const tanganiFokus = () => refreshUser()
    const tanganiVisibilitas = () => {
      if (document.visibilityState === 'visible') refreshUser()
    }

    window.addEventListener('storage', tanganiPenyimpanan)
    window.addEventListener(EVENT_DATA_BERUBAH, tanganiDataBerubah)
    window.addEventListener('focus', tanganiFokus)
    document.addEventListener('visibilitychange', tanganiVisibilitas)
    return () => {
      window.removeEventListener('storage', tanganiPenyimpanan)
      window.removeEventListener(EVENT_DATA_BERUBAH, tanganiDataBerubah)
      window.removeEventListener('focus', tanganiFokus)
      document.removeEventListener('visibilitychange', tanganiVisibilitas)
    }
  }, [refreshUser])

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

    const master = cariPenggunaMaster(akun.email)
    if (!master) {
      return {
        berhasil: false,
        pesan: 'Data pengguna tidak ditemukan. Hubungi Admin Balitbang.',
      }
    }

    const sesi = bangunPengguna(master, TOKEN_TIRUAN, 'tab')
    try {
      simpanSesi(sesi)
    } catch {
      // Abaikan bila penyimpanan tidak tersedia.
    }
    setPengguna(sesi)
    return { berhasil: true, pengguna: sesi }
  }, [])

  const keluar = useCallback(() => {
    try {
      hapusSesi()
    } catch {
      // Abaikan bila penyimpanan tidak tersedia.
    }
    setPengguna(null)
  }, [])

  const nilai = useMemo(
    () => ({
      pengguna,
      peran: pengguna ? PERAN[pengguna.peran] : null,
      sudahMasuk: Boolean(pengguna),
      masuk,
      keluar,
      refreshUser,
    }),
    [pengguna, masuk, keluar, refreshUser],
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
