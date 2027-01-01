// Konstanta keamanan tiruan untuk pengembangan.
// HANYA UNTUK PENGEMBANGAN. Backend asli WAJIB membuat kata sandi sementara
// acak atau tautan sekali pakai untuk akun baru, bukan kata sandi tetap
// bersama seperti di bawah ini.
export const DEFAULT_PASSWORD_AWAL = 'mitra123'

// Aturan kata sandi dan pembatasan percobaan salah.
export const ATURAN_KATA_SANDI = {
  minimalKarakter: 8,
  maksPercobaanSalah: 5,
  jedaKunciMs: 60_000,
}

// Alamat halaman kata sandi.
export const PATH_GANTI_KATA_SANDI_PERTAMA = '/ganti-kata-sandi-pertama'
export const PATH_UBAH_KATA_SANDI = '/akun/kata-sandi'

// Aturan kata sandi dalam kalimat untuk ditampilkan di formulir.
export const TEKS_ATURAN_KATA_SANDI = [
  `Minimal ${ATURAN_KATA_SANDI.minimalKarakter} karakter.`,
  'Memuat huruf dan angka.',
  'Tidak sama dengan kata sandi lama.',
  'Tidak sama dengan kata sandi awal.',
]

export const PESAN_KATA_SANDI_AWAL_SISTEM =
  'Kata sandi awal diberikan sistem; pengguna wajib menggantinya saat pertama masuk.'
