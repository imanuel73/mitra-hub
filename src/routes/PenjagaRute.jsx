import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { PERAN } from '../constants/peran'

// Penjaga 1: pengguna harus sudah masuk.
export function PerluMasuk({ children }) {
  const { pengguna } = useAuth()
  const lokasi = useLocation()

  if (!pengguna) {
    return <Navigate to="/masuk" replace state={{ dari: lokasi.pathname }} />
  }
  return children
}

// Penjaga 2: rute hanya boleh dibuka oleh peran yang cocok.
export function BatasiPeran({ peran, children }) {
  const { pengguna } = useAuth()

  if (pengguna && pengguna.peran !== peran) {
    return <Navigate to={PERAN[pengguna.peran].dashboardPath} replace />
  }
  return children
}
