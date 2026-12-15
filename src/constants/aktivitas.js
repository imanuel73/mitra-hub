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
  tugaskan: { label: 'Tugaskan verifikator', kelas: 'bg-blue-500/10 text-blue-700' },
  ubah: { label: 'Ubah metadata', kelas: 'bg-slate-500/10 text-slate-700' },
}

export function ambilAksi(kunci) {
  return AKSI_AKTIVITAS[kunci] ?? { label: kunci, kelas: 'bg-surface-muted text-ink-muted' }
}
