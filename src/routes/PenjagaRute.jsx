import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  PERAN,
  PATH_AKSES_DITOLAK,
  butuhAksesDitolak,
} from '../constants/peran'
import { PATH_GANTI_KATA_SANDI_PERTAMA } from '../constants/keamanan'

// Penjaga 1: pengguna harus sudah masuk.
// Tamu yang membuka halaman persetujuan atau repository internal diarahkan
// ke Akses Ditolak.
// Catatan: penjagaan ini hanya untuk kenyamanan pengguna di front end.
// Backend asli wajib memeriksa sesi dan peran pada setiap permintaan.
export function PerluMasuk({ children }) {
  const { pengguna } = useAuth()
  const lokasi = useLocation()

  if (!pengguna) {
    if (butuhAksesDitolak(lokasi.pathname)) {
      return <Navigate to={PATH_AKSES_DITOLAK} replace />
    }
    return <Navigate to="/masuk" replace state={{ dari: lokasi.pathname }} />
  }
  return children
}

// Penjaga 2: rute hanya boleh dibuka oleh peran yang cocok.
// `peran` dapat berupa satu peran atau daftar peran yang diizinkan.
// Bila `tolakKe` diisi, peran lain diarahkan ke halaman tersebut.
// Catatan: penjagaan ini hanya untuk kenyamanan pengguna di front end.
// Backend asli wajib menegakkan aturan peran yang sama.
export function BatasiPeran({ peran, tolakKe, children }) {
  const { pengguna } = useAuth()
  const daftarPeran = Array.isArray(peran) ? peran : [peran]

  if (pengguna && !daftarPeran.includes(pengguna.peran)) {
    if (tolakKe) return <Navigate to={tolakKe} replace />
    return <Navigate to={PERAN[pengguna.peran].dashboardPath} replace />
  }
  return children
}

// Penjaga 3: pengguna yang wajib mengganti kata sandi awal hanya boleh
// membuka halaman Ganti Kata Sandi Pertama. Rute lain dialihkan ke halaman
// tersebut sampai kata sandi berhasil diganti.
// Catatan: penjagaan ini hanya untuk kenyamanan pengguna di front end.
// Backend asli wajib menolak permintaan lain sampai kata sandi diganti.
export function WajibGantiKataSandi({ children }) {
  const { pengguna } = useAuth()
  const lokasi = useLocation()

  if (
    pengguna?.harusGantiSandi &&
    lokasi.pathname !== PATH_GANTI_KATA_SANDI_PERTAMA
  ) {
    return <Navigate to={PATH_GANTI_KATA_SANDI_PERTAMA} replace />
  }
  return children
}
