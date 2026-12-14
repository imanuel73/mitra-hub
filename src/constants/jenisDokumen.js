// Jenis dokumen kajian (spesifikasi bagian 7).

export const JENIS_DOKUMEN = [
  { kunci: 'penelitian', nama: 'Penelitian', keterangan: 'Kajian ilmiah dengan metode penelitian.' },
  { kunci: 'kajian_teknis', nama: 'Kajian Teknis', keterangan: 'Kajian teknis untuk perencanaan atau desain.' },
  { kunci: 'evaluasi', nama: 'Evaluasi', keterangan: 'Evaluasi program, kebijakan, atau kegiatan.' },
  { kunci: 'studi_kelayakan', nama: 'Studi Kelayakan', keterangan: 'Penilaian kelayakan suatu rencana.' },
  { kunci: 'survei', nama: 'Survei', keterangan: 'Pengumpulan data lapangan.' },
  { kunci: 'rencana_induk', nama: 'Rencana Induk', keterangan: 'Dokumen perencanaan jangka panjang.' },
  { kunci: 'rekomendasi_kebijakan', nama: 'Rekomendasi Kebijakan', keterangan: 'Usulan kebijakan berbasis kajian.' },
]

export function ambilJenisDokumen(kunci) {
  return JENIS_DOKUMEN.find((jenis) => jenis.kunci === kunci) ?? null
}
