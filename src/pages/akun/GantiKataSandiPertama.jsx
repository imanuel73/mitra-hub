import { Navigate } from 'react-router-dom'
import PageHeader from '../../components/layout/PageHeader'
import FormKataSandi from '../../components/akun/FormKataSandi'
import { useAuth } from '../../context/AuthContext'
import { PERAN } from '../../constants/peran'
import { PESAN_KATA_SANDI_AWAL_SISTEM } from '../../constants/keamanan'

export default function GantiKataSandiPertama() {
  const { pengguna } = useAuth()

  // Pengguna yang tidak wajib mengganti kata sandi tidak perlu membuka
  // halaman ini.
  if (!pengguna?.harusGantiSandi) {
    return (
      <Navigate
        to={PERAN[pengguna.peran].dashboardPath}
        replace
      />
    )
  }

  return (
    <>
      <PageHeader
        label="Keamanan Akun"
        judul="Ganti Kata Sandi Pertama"
        keterangan={`${PESAN_KATA_SANDI_AWAL_SISTEM} Ganti kata sandi awal Anda sebelum melanjutkan ke halaman lain.`}
      />

      <div className="max-w-xl rounded-card border border-line bg-surface p-6 shadow-sm">
        <FormKataSandi labelTombol="Ganti Kata Sandi" />
      </div>
    </>
  )
}
