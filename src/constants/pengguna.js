// Akun contoh untuk pengembangan (SESI 2).
// Autentikasi masih tiruan di sisi peramban. Server asli dibuat pada sesi layanan data.

export const KATA_SANDI_CONTOH = 'mitra123'

export const AKUN_CONTOH = [
  {
    email: 'superadmin@mitrahub.go.id',
    nama: 'Rani Kusuma',
    peran: 'super_admin',
  },
  {
    email: 'balitbang@mitrahub.go.id',
    nama: 'Dewi Anggraini',
    peran: 'admin_balitbang',
  },
  {
    email: 'verifikator@mitrahub.go.id',
    nama: 'Budi Santoso',
    peran: 'verifikator',
  },
  {
    email: 'opd@mitrahub.go.id',
    nama: 'Siti Rahmawati',
    peran: 'opd',
    opd: 'Bappeda Kota',
  },
]

export function cariAkunContoh(email) {
  const kunci = String(email ?? '').trim().toLowerCase()
  const akun = AKUN_CONTOH.find((item) => item.email === kunci)
  if (!akun) return null
  return { ...akun, kataSandi: KATA_SANDI_CONTOH }
}
