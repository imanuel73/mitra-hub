// Pengaturan sistem (spesifikasi bagian 12 dan 14).
// Sumber tunggal jenis berkas yang diizinkan dan nilai bawaan pengaturan.
// Nilai aktif disimpan di localStorage lewat penyimpananContoh dan diubah
// lewat pengaturanService oleh Super Admin.

export const JENIS_BERKAS = [
  {
    kunci: 'pdf',
    label: 'PDF',
    keterangan: 'Format utama publikasi. Selalu diizinkan.',
    utama: true,
  },
  {
    kunci: 'docx',
    label: 'DOCX',
    keterangan: 'Dokumen Microsoft Word.',
    utama: false,
  },
  {
    kunci: 'xlsx',
    label: 'XLSX',
    keterangan: 'Lembar kerja Microsoft Excel.',
    utama: false,
  },
  {
    kunci: 'pptx',
    label: 'PPTX',
    keterangan: 'Presentasi Microsoft PowerPoint.',
    utama: false,
  },
  {
    kunci: 'odt',
    label: 'ODT',
    keterangan: 'Dokumen OpenDocument Text.',
    utama: false,
  },
  {
    kunci: 'ods',
    label: 'ODS',
    keterangan: 'Lembar kerja OpenDocument Spreadsheet.',
    utama: false,
  },
]

export const PENGATURAN_AWAL = {
  jenisFileDiizinkan: JENIS_BERKAS.map((jenis) => jenis.kunci),
  ukuranMaksMB: 25,
  izinUnduhDefault: false,
}

// Objek hidup yang diubah oleh pengaturanService dan dimuat ulang oleh
// penyimpananContoh saat aplikasi dibuka.
export const PENGATURAN_CONTOH = {
  ...PENGATURAN_AWAL,
  jenisFileDiizinkan: [...PENGATURAN_AWAL.jenisFileDiizinkan],
}

// Daftar ekstensi (untuk atribut accept dan validasi UI), PDF selalu pertama.
export function terimaBerkas(pengaturan = PENGATURAN_AWAL) {
  const diizinkan = new Set(['pdf', ...(pengaturan?.jenisFileDiizinkan ?? [])])
  return JENIS_BERKAS.filter((jenis) => diizinkan.has(jenis.kunci))
    .map((jenis) => `.${jenis.kunci}`)
    .join(',')
}

export function labelJenisBerkas(kunci) {
  return JENIS_BERKAS.find((jenis) => jenis.kunci === kunci)?.label ?? String(kunci).toUpperCase()
}
