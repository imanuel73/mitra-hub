// Aturan hak akses file (spesifikasi bagian 5.5).
// Metadata boleh dibaca petugas Balitbang; unduhan mengikuti izin OPD.
// Ini hanya pemeriksaan tampilan; backend tetap wajib memeriksa ulang.

const AKSES_FILE_TERBUKA = ['publik', 'internal_opd']

/**
 * Hasil: { boleh: boolean, alasan: string }.
 * `alasan` menjelaskan kenapa unduhan tidak boleh dilakukan.
 */
export function cekUnduhDokumen(dokumen) {
  if (!dokumen) {
    return { boleh: false, alasan: 'Dokumen tidak ditemukan.' }
  }
  if (!dokumen.izinUnduh) {
    return { boleh: false, alasan: 'OPD pemilik tidak mengizinkan unduhan file.' }
  }
  if (dokumen.tingkatAkses === 'terbatas') {
    return {
      boleh: false,
      alasan: 'File terbatas. Unduhan memerlukan izin pemilik dokumen.',
    }
  }
  if (dokumen.tingkatAkses === 'metadata_publik_file_terbatas') {
    return {
      boleh: false,
      alasan: 'Hanya metadata yang terbuka. File lengkap memerlukan izin.',
    }
  }
  if (!AKSES_FILE_TERBUKA.includes(dokumen.tingkatAkses)) {
    return { boleh: false, alasan: 'Status akses dokumen belum jelas.' }
  }
  return { boleh: true, alasan: '' }
}

/**
 * Boleh membuka atau melihat isi file (bukan hanya metadata).
 */
export function cekLihatDokumen(dokumen) {
  if (!dokumen) {
    return { boleh: false, alasan: 'Dokumen tidak ditemukan.' }
  }
  if (dokumen.tingkatAkses === 'terbatas') {
    return {
      boleh: false,
      alasan: 'File terbatas. Hanya pengguna yang diberi izin dapat membukanya.',
    }
  }
  if (!AKSES_FILE_TERBUKA.includes(dokumen.tingkatAkses)) {
    return {
      boleh: false,
      alasan: 'Hanya metadata yang terbuka. File lengkap memerlukan izin.',
    }
  }
  return { boleh: true, alasan: '' }
}
