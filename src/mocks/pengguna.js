// Data contoh pengguna untuk pengembangan (SESI 4).
// Akun login mengacu ke data pengguna ini. Kata sandi tidak disimpan sebagai
// teks asli; hash dan salt dibuat saat migrasi atau saat kata sandi diatur.

export const PENGGUNA_TAMBAHAN = [
  { nama: 'Rani Kusuma', email: 'superadmin@mitrahub.go.id', peran: 'super_admin', opd: null, aktif: true, harus_ganti_sandi: false },
  { nama: 'Dewi Anggraini', email: 'balitbang@mitrahub.go.id', peran: 'admin_balitbang', opd: null, aktif: true, harus_ganti_sandi: false },
  { nama: 'Budi Santoso', email: 'verifikator@mitrahub.go.id', peran: 'verifikator', opd: null, aktif: true, harus_ganti_sandi: false },
  { nama: 'Siti Rahmawati', email: 'opd@mitrahub.go.id', peran: 'opd', opd: 'bappeda-kota', aktif: true, harus_ganti_sandi: false },
  { nama: 'Andi Prasetyo', email: 'andi@mitrahub.go.id', peran: 'opd', opd: 'dinas-pendidikan', aktif: true, harus_ganti_sandi: false },
  { nama: 'Ratna Wulandari', email: 'ratna@mitrahub.go.id', peran: 'opd', opd: 'dinas-kesehatan', aktif: true, harus_ganti_sandi: false },
  { nama: 'Hendra Saputra', email: 'hendra@mitrahub.go.id', peran: 'opd', opd: 'dinas-pu', aktif: true, harus_ganti_sandi: false },
  { nama: 'Maya Kartika', email: 'maya@mitrahub.go.id', peran: 'opd', opd: 'dinas-lingkungan', aktif: true, harus_ganti_sandi: false },
  { nama: 'Joko Susilo', email: 'joko@mitrahub.go.id', peran: 'opd', opd: 'dinas-pertanian', aktif: true, harus_ganti_sandi: false },
  { nama: 'Lestari Ningsih', email: 'lestari@mitrahub.go.id', peran: 'opd', opd: 'dinas-sosial', aktif: true, harus_ganti_sandi: false },
  { nama: 'Bagus Firmansyah', email: 'bagus@mitrahub.go.id', peran: 'opd', opd: 'dinas-pariwisata', aktif: true, harus_ganti_sandi: false },
  { nama: 'Ayu Prameswari', email: 'ayu@mitrahub.go.id', peran: 'verifikator', opd: null, aktif: true, harus_ganti_sandi: false },
  { nama: 'Fajar Nugroho', email: 'fajar@mitrahub.go.id', peran: 'verifikator', opd: null, aktif: false, harus_ganti_sandi: false },
  { nama: 'Nadia Safitri', email: 'nadia@mitrahub.go.id', peran: 'opd', opd: 'dinas-pendidikan', aktif: true, harus_ganti_sandi: false },
]
