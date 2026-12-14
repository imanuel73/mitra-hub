// Sektor dan subbidang kajian (spesifikasi bagian 5.4).
// Dikelola dari halaman admin nanti; untuk sekarang dipakai sebagai konstanta.

export const SEKTOR = [
  {
    kunci: 'ekonomi',
    nama: 'Ekonomi',
    contoh: ['UMKM', 'Perdagangan', 'Investasi'],
  },
  {
    kunci: 'pendidikan',
    nama: 'Pendidikan',
    contoh: ['Pendidikan Dasar', 'Pendidikan Menengah'],
  },
  {
    kunci: 'kesehatan',
    nama: 'Kesehatan',
    contoh: ['Pelayanan Kesehatan', 'Kesehatan Masyarakat'],
  },
  {
    kunci: 'infrastruktur',
    nama: 'Infrastruktur',
    contoh: ['Jalan', 'Jembatan', 'Transportasi'],
  },
  {
    kunci: 'pertanian',
    nama: 'Pertanian',
    contoh: ['Tanaman Pangan', 'Perkebunan', 'Peternakan'],
  },
  {
    kunci: 'lingkungan',
    nama: 'Lingkungan',
    contoh: ['Persampahan', 'Kehutanan', 'Pencemaran'],
  },
  {
    kunci: 'pemerintahan',
    nama: 'Pemerintahan',
    contoh: ['Pelayanan Publik', 'Kelembagaan'],
  },
  {
    kunci: 'sosial',
    nama: 'Sosial',
    contoh: ['Kemiskinan', 'Pemberdayaan Masyarakat'],
  },
  {
    kunci: 'pariwisata',
    nama: 'Pariwisata',
    contoh: ['Destinasi', 'Ekonomi Kreatif'],
  },
]

export function ambilSektor(kunci) {
  return SEKTOR.find((sektor) => sektor.kunci === kunci) ?? null
}
