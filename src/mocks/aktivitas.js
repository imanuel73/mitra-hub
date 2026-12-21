// Data contoh riwayat aktivitas (audit trail) untuk pengembangan (SESI 4).
// Aktivitas hanya ditambah (append-only); tidak ada fungsi ubah atau hapus.

import { tentukanJenisEntitas } from '../constants/aktivitas.js'
import { cariPenggunaMaster } from '../services/dataMaster.js'

function jamLalu(jumlahJam) {
  const waktu = new Date()
  waktu.setHours(waktu.getHours() - jumlahJam)
  return waktu.toISOString()
}

export function catatAktivitasContoh({
  aktor,
  aktorId,
  peran,
  aksi,
  dokumenId,
  keterangan,
  jenisEntitas,
  entitasId,
  perubahan,
}) {
  AKTIVITAS_CONTOH.unshift({
    id: `akt-baru-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    waktu: new Date().toISOString(),
    aktor,
    aktorId: aktorId ?? cariPenggunaMaster(aktor)?.email ?? null,
    peran,
    aksi,
    dokumenId,
    jenisEntitas:
      jenisEntitas ?? tentukanJenisEntitas({ dokumenId, keterangan }),
    entitasId: entitasId ?? dokumenId ?? null,
    keterangan,
    ...(perubahan ? { perubahan } : {}),
  })
  return AKTIVITAS_CONTOH[0]
}

export const AKTIVITAS_CONTOH = [
  {
    id: 'akt-001',
    waktu: jamLalu(2),
    aktor: 'Siti Rahmawati',
    peran: 'opd',
    aksi: 'kirim',
    dokumenId: 'dok-001',
    jenisEntitas: 'dokumen',
    entitasId: 'dok-001',
    keterangan: 'Mengirim dokumen untuk diverifikasi.',
  },
  {
    id: 'akt-002',
    waktu: jamLalu(5),
    aktor: 'Budi Santoso',
    peran: 'verifikator',
    aksi: 'mulai_periksa',
    dokumenId: 'dok-002',
    jenisEntitas: 'dokumen',
    entitasId: 'dok-002',
    keterangan: 'Memulai pemeriksaan dokumen.',
  },
  {
    id: 'akt-003',
    waktu: jamLalu(8),
    aktor: 'Budi Santoso',
    peran: 'verifikator',
    aksi: 'minta_perbaikan',
    dokumenId: 'dok-003',
    jenisEntitas: 'dokumen',
    entitasId: 'dok-003',
    keterangan: 'Meminta perbaikan tabel rekap.',
  },
  {
    id: 'akt-004',
    waktu: jamLalu(26),
    aktor: 'Joko Susilo',
    peran: 'opd',
    aksi: 'ajukan_kembali',
    dokumenId: 'dok-007',
    jenisEntitas: 'dokumen',
    entitasId: 'dok-007',
    keterangan: 'Mengirim ulang dokumen setelah perbaikan.',
  },
  {
    id: 'akt-005',
    waktu: jamLalu(30),
    aktor: 'Budi Santoso',
    peran: 'verifikator',
    aksi: 'setujui',
    dokumenId: 'dok-004',
    jenisEntitas: 'dokumen',
    entitasId: 'dok-004',
    keterangan: 'Merekomendasikan dokumen untuk persetujuan publikasi.',
  },
  {
    id: 'akt-006',
    waktu: jamLalu(52),
    aktor: 'Dewi Anggraini',
    peran: 'admin_balitbang',
    aksi: 'publikasi',
    dokumenId: 'dok-011',
    jenisEntitas: 'dokumen',
    entitasId: 'dok-011',
    keterangan: 'Menyetujui dan menayangkan dokumen di repository publik.',
  },
  {
    id: 'akt-007',
    waktu: jamLalu(74),
    aktor: 'Siti Rahmawati',
    peran: 'opd',
    aksi: 'unggah',
    dokumenId: 'dok-008',
    jenisEntitas: 'dokumen',
    entitasId: 'dok-008',
    keterangan: 'Membuat draft dokumen baru.',
  },
  {
    id: 'akt-008',
    waktu: jamLalu(96),
    aktor: 'Maya Kartika',
    peran: 'opd',
    aksi: 'unggah',
    dokumenId: 'dok-017',
    jenisEntitas: 'dokumen',
    entitasId: 'dok-017',
    keterangan: 'Mengunggah dokumen kajian baru.',
  },
  {
    id: 'akt-009',
    waktu: jamLalu(120),
    aktor: 'Budi Santoso',
    peran: 'verifikator',
    aksi: 'tolak',
    dokumenId: 'dok-013',
    jenisEntitas: 'dokumen',
    entitasId: 'dok-013',
    keterangan: 'Menolak dokumen karena metode sampel tidak dijelaskan.',
  },
  {
    id: 'akt-010',
    waktu: jamLalu(144),
    aktor: 'Dewi Anggraini',
    peran: 'admin_balitbang',
    aksi: 'arsipkan',
    dokumenId: 'dok-012',
    jenisEntitas: 'dokumen',
    entitasId: 'dok-012',
    keterangan: 'Mengarsipkan dokumen lama.',
  },
]
