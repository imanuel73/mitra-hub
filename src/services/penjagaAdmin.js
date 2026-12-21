// Penjaga peran untuk service alur dokumen Admin Balitbang.
// Penjagaan ini hanya untuk kenyamanan pengguna di front end. Backend asli
// WAJIB menegakkan aturan peran yang sama di server.

import { PERAN_MASTER } from '../constants/peran.js'
import { cariPenggunaMaster } from './dataMaster.js'

export function pastikanAdminAlur(pengguna, konteks = 'halaman ini') {
  if (!pengguna) {
    throw new Error('Nama pengguna tidak diketahui. Silakan masuk kembali.')
  }
  if (!PERAN_MASTER.includes(pengguna.peran)) {
    throw new Error(
      `Akses ditolak. Hanya Admin Balitbang atau Super Admin yang dapat mengakses ${konteks}.`,
    )
  }
  return pengguna
}

export function aktorPengguna(pengguna) {
  const master = cariPenggunaMaster(pengguna?.email ?? pengguna?.nama)
  return {
    aktor: pengguna?.nama ?? master?.nama ?? 'Admin Balitbang',
    aktorId: master?.email ?? pengguna?.email ?? null,
    peran: pengguna?.peran ?? master?.peran ?? 'admin_balitbang',
  }
}
