// Aturan hak akses repository publik (SESI 9).
// Ini hanya penyaringan di lapisan tiruan/front end.
// Backend asli WAJIB menegakkan aturan yang sama pada setiap daftar, detail,
// pratinjau, dan unduhan; front end tidak boleh dipercaya sebagai pengaman.

import { IZIN_AKSES_CONTOH } from '../mocks/izinAkses.js'

// Peran internal yang boleh melihat semua dokumen berstatus Dipublikasikan.
export const PERAN_INTERNAL_REPOSITORY = [
  'admin_balitbang',
  'super_admin',
  'verifikator',
]

// Status verifikasi yang tidak boleh pernah muncul di repository publik.
export const STATUS_TERLARANG_REPOSITORY = [
  'draft',
  'menunggu_verifikasi',
  'dalam_pemeriksaan',
  'perlu_perbaikan',
  'diajukan_kembali',
  'menunggu_persetujuan',
  'ditolak',
  'diarsipkan',
]

function penggunaSudahMasuk(pengguna) {
  return Boolean(pengguna && pengguna.peran)
}

// Cek daftar izin dokumen Terbatas / file terbatas untuk pengguna ini.
export function punyaIzinKhusus(dokumen, pengguna) {
  if (!penggunaSudahMasuk(pengguna)) return false
  const izin = IZIN_AKSES_CONTOH[dokumen.id]
  if (!izin) return false
  const daftarOpd = izin.opd ?? []
  const daftarPengguna = (izin.pengguna ?? []).map((email) =>
    String(email).toLowerCase(),
  )
  if (pengguna.opd && daftarOpd.includes(pengguna.opd)) return true
  if (
    pengguna.email &&
    daftarPengguna.includes(String(pengguna.email).toLowerCase())
  ) {
    return true
  }
  return false
}

/**
 * Hasil: { terlihat, bolehPratinjau, bolehUnduh, pesanFile }.
 * `pesanFile` menjelaskan kenapa file tidak bisa dibuka/diunduh.
 */
export function cekAksesRepository(dokumen, pengguna = null) {
  const ditolak = {
    terlihat: false,
    bolehPratinjau: false,
    bolehUnduh: false,
    pesanFile: 'Dokumen tidak ditemukan atau Anda tidak memiliki akses.',
  }
  if (!dokumen) return ditolak

  // Hanya dokumen yang sudah dipublikasikan yang boleh tampil.
  if (dokumen.statusPublikasi !== 'dipublikasikan') return ditolak
  if (STATUS_TERLARANG_REPOSITORY.includes(dokumen.statusVerifikasi)) return ditolak

  const izinUnduh = Boolean(dokumen.izinUnduh)
  const pesanTidakBolehUnduh = izinUnduh
    ? ''
    : 'File ini tidak dapat diunduh karena OPD pemilik tidak mengizinkan unduhan.'

  // Admin, verifikator, dan super admin: sesuai kewenangan peran.
  if (
    penggunaSudahMasuk(pengguna) &&
    PERAN_INTERNAL_REPOSITORY.includes(pengguna.peran)
  ) {
    if (
      dokumen.tingkatAkses === 'metadata_publik_file_terbatas' &&
      !punyaIzinKhusus(dokumen, pengguna)
    ) {
      return {
        terlihat: true,
        bolehPratinjau: false,
        bolehUnduh: false,
        pesanFile: 'File memerlukan izin',
      }
    }
    if (
      !['publik', 'internal_opd', 'terbatas'].includes(dokumen.tingkatAkses)
    ) {
      return {
        terlihat: true,
        bolehPratinjau: false,
        bolehUnduh: false,
        pesanFile: 'File memerlukan izin',
      }
    }
    return {
      terlihat: true,
      bolehPratinjau: true,
      bolehUnduh: izinUnduh,
      pesanFile: pesanTidakBolehUnduh,
    }
  }

  // Tamu dan Operator OPD.
  if (dokumen.tingkatAkses === 'publik') {
    return {
      terlihat: true,
      bolehPratinjau: true,
      bolehUnduh: izinUnduh,
      pesanFile: pesanTidakBolehUnduh,
    }
  }

  if (dokumen.tingkatAkses === 'metadata_publik_file_terbatas') {
    // Metadata terbuka untuk semua. File hanya untuk yang diberi izin.
    if (punyaIzinKhusus(dokumen, pengguna)) {
      return {
        terlihat: true,
        bolehPratinjau: true,
        bolehUnduh: izinUnduh,
        pesanFile: pesanTidakBolehUnduh,
      }
    }
    return {
      terlihat: true,
      bolehPratinjau: false,
      bolehUnduh: false,
      pesanFile: 'File memerlukan izin',
    }
  }

  if (dokumen.tingkatAkses === 'internal_opd') {
    // Hanya OPD pemilik dokumen.
    if (
      penggunaSudahMasuk(pengguna) &&
      pengguna.peran === 'opd' &&
      pengguna.opd &&
      pengguna.opd === dokumen.opd
    ) {
      return {
        terlihat: true,
        bolehPratinjau: true,
        bolehUnduh: izinUnduh,
        pesanFile: pesanTidakBolehUnduh,
      }
    }
    return ditolak
  }

  if (dokumen.tingkatAkses === 'terbatas') {
    if (punyaIzinKhusus(dokumen, pengguna)) {
      return {
        terlihat: true,
        bolehPratinjau: true,
        bolehUnduh: izinUnduh,
        pesanFile: pesanTidakBolehUnduh,
      }
    }
    return ditolak
  }

  return ditolak
}
