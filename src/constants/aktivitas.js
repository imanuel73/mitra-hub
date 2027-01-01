// Jenis aksi pada riwayat aktivitas (audit trail).
// Sumber tunggal label aksi agar tidak di-hardcode di komponen.

export const AKSI_AKTIVITAS = {
  unggah: { label: 'Unggah dokumen', kelas: 'bg-slate-500/10 text-slate-700' },
  kirim: { label: 'Kirim verifikasi', kelas: 'bg-amber-500/10 text-amber-700' },
  mulai_periksa: { label: 'Mulai pemeriksaan', kelas: 'bg-blue-500/10 text-blue-700' },
  minta_perbaikan: { label: 'Minta perbaikan', kelas: 'bg-red-500/10 text-red-700' },
  ajukan_kembali: { label: 'Ajukan kembali', kelas: 'bg-violet-500/10 text-violet-700' },
  setujui: { label: 'Rekomendasi lulus', kelas: 'bg-teal-500/10 text-teal-700' },
  verifikasi: { label: 'Verifikasi selesai', kelas: 'bg-emerald-500/10 text-emerald-700' },
  publikasi: { label: 'Publikasikan', kelas: 'bg-emerald-500/10 text-emerald-700' },
  tolak: { label: 'Tolak', kelas: 'bg-red-700/10 text-red-800' },
  arsipkan: { label: 'Arsipkan', kelas: 'bg-neutral-500/10 text-neutral-600' },
  keluarkan_arsip: { label: 'Keluarkan dari arsip', kelas: 'bg-emerald-500/10 text-emerald-700' },
  tugaskan: { label: 'Tugaskan verifikator', kelas: 'bg-blue-500/10 text-blue-700' },
  kurasi: { label: 'Kurasi klasifikasi', kelas: 'bg-blue-500/10 text-blue-700' },
  pengingat: { label: 'Kirim pengingat', kelas: 'bg-amber-500/10 text-amber-700' },
  usulan_baru: { label: 'Usulan kajian baru', kelas: 'bg-sky-500/10 text-sky-700' },
  ubah_usulan: { label: 'Ubah usulan', kelas: 'bg-slate-500/10 text-slate-700' },
  batalkan_usulan: { label: 'Batalkan usulan', kelas: 'bg-red-500/10 text-red-700' },
  tanggapi_usulan: { label: 'Tanggapi usulan', kelas: 'bg-blue-500/10 text-blue-700' },
  teruskan_usulan: { label: 'Teruskan usulan ke OPD', kelas: 'bg-blue-500/10 text-blue-700' },
  tanggapi_usulan_opd: { label: 'Tanggapi usulan (OPD)', kelas: 'bg-violet-500/10 text-violet-700' },
  minta_tanggapan_ulang: { label: 'Minta tanggapan ulang', kelas: 'bg-amber-500/10 text-amber-700' },
  tutup_usulan: { label: 'Tutup usulan', kelas: 'bg-emerald-500/10 text-emerald-700' },
  unduh: { label: 'Unduh berkas', kelas: 'bg-sky-500/10 text-sky-700' },
  ubah: { label: 'Ubah metadata', kelas: 'bg-slate-500/10 text-slate-700' },
  tambah_data: { label: 'Tambah data master', kelas: 'bg-emerald-500/10 text-emerald-700' },
  ubah_data: { label: 'Ubah data master', kelas: 'bg-blue-500/10 text-blue-700' },
  nonaktifkan_data: { label: 'Nonaktifkan data', kelas: 'bg-amber-500/10 text-amber-700' },
  aktifkan_data: { label: 'Aktifkan data', kelas: 'bg-emerald-500/10 text-emerald-700' },
  hapus_data: { label: 'Hapus data', kelas: 'bg-red-500/10 text-red-700' },
  atur_kata_sandi: { label: 'Atur ulang kata sandi', kelas: 'bg-violet-500/10 text-violet-700' },
  ubah_kata_sandi: { label: 'Ubah kata sandi', kelas: 'bg-violet-500/10 text-violet-700' },
  ubah_pengaturan: { label: 'Ubah pengaturan', kelas: 'bg-blue-500/10 text-blue-700' },
}

export function ambilAksi(kunci) {
  return AKSI_AKTIVITAS[kunci] ?? { label: kunci, kelas: 'bg-surface-muted text-ink-muted' }
}

// Jenis entitas untuk filter riwayat aktivitas (activity_logs.entity_type).
export const JENIS_ENTITAS_AKTIVITAS = {
  dokumen: 'Dokumen',
  sektor: 'Sektor dan Subkategori',
  jenis_dokumen: 'Jenis Dokumen',
  kata_kunci: 'Kata Kunci Standar',
  opd: 'OPD',
  pengguna: 'Pengguna',
  pengaturan: 'Pengaturan Sistem',
  usulan: 'Usulan Kajian',
  sistem: 'Sistem',
}

// Menentukan jenis entitas dari catatan aktivitas. Data lama (sebelum
// activity_logs punya entity_type) dikenali dari dokumenId atau keterangan.
export function tentukanJenisEntitas(aktivitas) {
  if (!aktivitas) return 'sistem'
  if (aktivitas.jenisEntitas) return aktivitas.jenisEntitas
  if (aktivitas.dokumenId) return 'dokumen'
  const teks = String(aktivitas.keterangan ?? '').toLowerCase()
  if (teks.includes('pengaturan sistem')) return 'pengaturan'
  if (teks.includes('pengguna')) return 'pengguna'
  if (teks.includes('kata kunci')) return 'kata_kunci'
  if (teks.includes('jenis dokumen')) return 'jenis_dokumen'
  if (teks.includes('sektor') || teks.includes('subkategori')) return 'sektor'
  if (teks.includes('opd')) return 'opd'
  return 'sistem'
}
