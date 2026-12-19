// Data contoh riwayat status, hasil checklist, dan catatan perbaikan (SESI 6-7).
// Data awal dibuat dari status dokumen saat ini, bukan rekaman sebenarnya.
// Perubahan selama sesi peramban disimpan di objek tersimpan di bawah.

import { CHECKLIST_CONTOH } from './checklist.js'
import { cariPenggunaMaster } from '../services/dataMaster.js'

// Riwayat status yang sudah tercatat selama sesi peramban.
// Kunci: id dokumen, nilai: daftar riwayat terbaru lebih dulu.
export const RIWAYAT_TERSIMPAN = {}

// Hasil checklist yang sudah disimpan selama sesi peramban.
// Kunci: id dokumen, nilai: daftar butir checklist.
export const HASIL_CHECKLIST_TERSIMPAN = {}

// Catatan perbaikan yang sudah dibuat selama sesi peramban.
// Kunci: id dokumen, nilai: daftar catatan terbaru lebih dulu.
export const CATATAN_PERBAIKAN_TERSIMPAN = {}

// Status lama dan status baru untuk setiap langkah riwayat.
// 'publikasi' tidak mengubah status verifikasi; pada riwayat ditampilkan
// sebagai perubahan status publikasi menjadi Dipublikasikan.
const TRANSISI_STATUS = {
  unggah: { lama: null, baru: 'draft' },
  kirim: { lama: 'draft', baru: 'menunggu_verifikasi' },
  mulai_periksa: { lama: 'menunggu_verifikasi', baru: 'dalam_pemeriksaan' },
  minta_perbaikan: { lama: 'dalam_pemeriksaan', baru: 'perlu_perbaikan' },
  ajukan_kembali: { lama: 'perlu_perbaikan', baru: 'diajukan_kembali' },
  setujui: { lama: 'dalam_pemeriksaan', baru: 'menunggu_persetujuan' },
  verifikasi: { lama: 'menunggu_persetujuan', baru: 'terverifikasi' },
  publikasi: { lama: 'terverifikasi', baru: 'dipublikasikan' },
  tolak: { lama: 'dalam_pemeriksaan', baru: 'ditolak' },
  arsipkan: { lama: 'terverifikasi', baru: 'diarsipkan' },
}

// Langkah setelah unggah, sesuai status verifikasi sekarang (bagian 9).
const LANGKAH_PER_STATUS = {
  draft: [],
  menunggu_verifikasi: ['kirim'],
  dalam_pemeriksaan: ['kirim', 'mulai_periksa'],
  perlu_perbaikan: ['kirim', 'mulai_periksa', 'minta_perbaikan'],
  diajukan_kembali: ['kirim', 'mulai_periksa', 'minta_perbaikan', 'ajukan_kembali'],
  menunggu_persetujuan: ['kirim', 'mulai_periksa', 'setujui'],
  terverifikasi: ['kirim', 'mulai_periksa', 'setujui', 'verifikasi'],
  dipublikasikan: ['kirim', 'mulai_periksa', 'setujui', 'verifikasi', 'publikasi'],
  ditolak: ['kirim', 'mulai_periksa', 'tolak'],
  diarsipkan: ['kirim', 'mulai_periksa', 'setujui', 'verifikasi', 'arsipkan'],
}

// Waktu tiap langkah disebar antara tanggal unggah dan sekarang, supaya
// tidak ada riwayat yang bertanggal di masa depan.
function sebarWaktu(waktuAwal, jumlah) {
  const awal = new Date(waktuAwal).getTime()
  const akhir = Math.max(Date.now(), awal + jumlah * 60 * 60 * 1000)
  return Array.from({ length: jumlah }, (_, indeks) =>
    new Date(awal + ((akhir - awal) * (indeks + 1)) / (jumlah + 1)).toISOString(),
  )
}

export function riwayatStatusContoh(dokumen) {
  const langkah = [...(LANGKAH_PER_STATUS[dokumen.statusVerifikasi] ?? [])]
  if (
    dokumen.statusPublikasi === 'dipublikasikan' &&
    !langkah.includes('publikasi')
  ) {
    langkah.push('publikasi')
  }
  const waktu = sebarWaktu(dokumen.tanggalUnggah, langkah.length)
  const pengunggah = dokumen.pengunggah || 'Operator OPD'
  const verifikator = dokumen.verifikator || 'Budi Santoso'
  const pengunggahId =
    dokumen.pengunggahId ?? cariPenggunaMaster(pengunggah)?.email ?? null
  const verifikatorId =
    dokumen.verifikatorId ?? cariPenggunaMaster(verifikator)?.email ?? null
  const adminId = cariPenggunaMaster('Dewi Anggraini')?.email ?? null

  const daftar = [
    {
      id: `${dokumen.id}-unggah`,
      waktu: dokumen.tanggalUnggah,
      aktor: pengunggah,
      aktorId: pengunggahId,
      peran: 'opd',
      aksi: 'unggah',
      statusLama: TRANSISI_STATUS.unggah.lama,
      statusBaru: TRANSISI_STATUS.unggah.baru,
      keterangan: 'Mengunggah dokumen kajian.',
    },
  ]

  const keteranganAksi = {
    kirim: {
      aktor: pengunggah,
      aktorId: pengunggahId,
      peran: 'opd',
      teks: 'Mengirim dokumen untuk diverifikasi.',
    },
    mulai_periksa: {
      aktor: verifikator,
      aktorId: verifikatorId,
      peran: 'verifikator',
      teks: 'Memulai pemeriksaan dokumen.',
    },
    minta_perbaikan: {
      aktor: verifikator,
      aktorId: verifikatorId,
      peran: 'verifikator',
      teks: 'Mengembalikan dokumen dengan catatan perbaikan.',
    },
    ajukan_kembali: {
      aktor: pengunggah,
      aktorId: pengunggahId,
      peran: 'opd',
      teks: 'Mengirim ulang dokumen setelah perbaikan.',
    },
    setujui: {
      aktor: verifikator,
      aktorId: verifikatorId,
      peran: 'verifikator',
      teks: 'Merekomendasikan dokumen untuk persetujuan publikasi.',
    },
    verifikasi: {
      aktor: 'Dewi Anggraini',
      aktorId: adminId,
      peran: 'admin_balitbang',
      teks: 'Menyetujui dokumen sebagai terverifikasi.',
    },
    publikasi: {
      aktor: 'Dewi Anggraini',
      aktorId: adminId,
      peran: 'admin_balitbang',
      teks: 'Menayangkan dokumen di repository sesuai hak akses.',
    },
    tolak: {
      aktor: verifikator,
      aktorId: verifikatorId,
      peran: 'verifikator',
      teks: 'Menolak pengajuan dengan alasan tercatat.',
    },
    arsipkan: {
      aktor: 'Dewi Anggraini',
      aktorId: adminId,
      peran: 'admin_balitbang',
      teks: 'Mengarsipkan dokumen tanpa menghapus riwayat.',
    },
  }

  langkah.forEach((aksi, indeks) => {
    const isi = keteranganAksi[aksi]
    if (!isi) return
    daftar.push({
      id: `${dokumen.id}-${aksi}`,
      waktu: waktu[indeks],
      aktor: isi.aktor,
      aktorId: isi.aktorId,
      peran: isi.peran,
      aksi,
      statusLama: TRANSISI_STATUS[aksi]?.lama ?? null,
      statusBaru: TRANSISI_STATUS[aksi]?.baru ?? null,
      keterangan: isi.teks,
    })
  })

  return daftar.sort((a, b) => new Date(b.waktu) - new Date(a.waktu))
}

// Pola hasil checklist menurut status dokumen.
const POLA_HASIL = {
  draft: 'belum',
  menunggu_verifikasi: 'belum',
  dalam_pemeriksaan: 'sebagian',
  diajukan_kembali: 'sebagian',
  perlu_perbaikan: 'perlu_perbaikan',
  ditolak: 'ditolak',
  menunggu_persetujuan: 'lulus',
  terverifikasi: 'lulus',
  dipublikasikan: 'lulus',
  diarsipkan: 'lulus',
}

// Butir yang gagal pada status tertentu.
const BUTIR_GAGAL = {
  perlu_perbaikan: ['chl-001'],
  ditolak: ['chl-002', 'chl-004'],
  sebagian: ['chl-005'],
}

export function hasilChecklistContoh(dokumen) {
  const pola = POLA_HASIL[dokumen.statusVerifikasi] ?? 'belum'
  const gagal = new Set(BUTIR_GAGAL[pola] ?? [])

  return CHECKLIST_CONTOH.map((butir) => {
    let hasil = null
    if (pola === 'lulus') hasil = 'lulus'
    else if (pola === 'sebagian' || pola === 'perlu_perbaikan' || pola === 'ditolak') {
      hasil = gagal.has(butir.id) ? 'gagal' : 'lulus'
    }
    return { ...butir, hasil, catatan: '' }
  })
}

// Butir checklist kosong untuk pemeriksaan baru.
export function checklistKosong() {
  return CHECKLIST_CONTOH.map((butir) => ({
    ...butir,
    hasil: null,
    catatan: '',
  }))
}

// Catatan perbaikan contoh untuk dokumen berstatus Perlu Perbaikan.
export function catatanPerbaikanContoh(dokumen) {
  if (!dokumen.catatanVerifikasi || dokumen.statusVerifikasi !== 'perlu_perbaikan') {
    return []
  }
  const awal = new Date(dokumen.tanggalUnggah).getTime()
  const waktu = new Date(
    Math.min(Date.now(), awal + 24 * 60 * 60 * 1000),
  ).toISOString()
  return [
    {
      id: `${dokumen.id}-revisi-awal`,
      dokumenId: dokumen.id,
      oleh: dokumen.verifikator || 'Verifikator Balitbang',
      olehId:
        dokumen.verifikatorId ??
        cariPenggunaMaster(dokumen.verifikator)?.email ??
        null,
      peran: 'verifikator',
      waktu,
      isi: dokumen.catatanVerifikasi,
      status: 'terbuka',
      diselesaikanWaktu: null,
    },
  ]
}

