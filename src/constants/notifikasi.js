// Jenis notifikasi dalam aplikasi. Sumber tunggal label agar tidak
// di-hardcode di komponen tampilan.

export const JENIS_NOTIFIKASI = {
  dokumen_baru: 'Dokumen baru',
  dokumen_diajukan_kembali: 'Dokumen diajukan kembali',
  dokumen_menunggu_persetujuan: 'Menunggu persetujuan',
  usulan_baru: 'Usulan baru',
  usulan_ditanggapi_opd: 'Usulan ditanggapi OPD',
  dokumen_belum_ditugaskan: 'Dokumen belum ditugaskan',
  dokumen_belum_ditangani: 'Dokumen belum ditangani',
  dokumen_ditugaskan: 'Dokumen ditugaskan',
  dokumen_dikirim: 'Dokumen dikirim',
  dokumen_diperiksa: 'Dokumen diperiksa',
  dokumen_perlu_perbaikan: 'Perlu perbaikan',
  dokumen_disetujui: 'Dokumen disetujui',
  dokumen_dipublikasikan: 'Dokumen dipublikasikan',
  dokumen_ditolak: 'Dokumen ditolak',
  dokumen_diarsipkan: 'Dokumen diarsipkan',
  usulan_diteruskan: 'Usulan diteruskan',
  tanggapan_akhir_usulan: 'Tanggapan akhir usulan',
  pengingat_perbaikan: 'Pengingat perbaikan',
}

export function labelJenisNotifikasi(kunci) {
  return JENIS_NOTIFIKASI[kunci] ?? kunci ?? '—'
}
