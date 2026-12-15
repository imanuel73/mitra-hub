// Lapisan service pemeriksaan dokumen (SESI 6).
// Memakai data contoh; ganti dengan panggilan HTTP saat backend tersedia.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import {
  hasilChecklistContoh,
  riwayatStatusContoh,
} from '../mocks/verifikasiDokumen.js'
import { salin, tunda } from './pembantu.js'

/**
 * Riwayat status satu dokumen, terbaru lebih dulu.
 */
export async function riwayatStatusDokumen(id) {
  await tunda()
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) return []
  return salin(riwayatStatusContoh(dokumen))
}

/**
 * Hasil checklist satu dokumen beserta ringkasan butir wajib.
 */
export async function checklistDokumen(id) {
  await tunda()
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) return null

  const butir = hasilChecklistContoh(dokumen)
  const wajib = butir.filter((item) => item.wajib)
  const wajibLulus = wajib.filter((item) => item.hasil === 'lulus').length

  return {
    butir: salin(butir),
    wajibTotal: wajib.length,
    wajibLulus,
    sudahDiperiksa: butir.some((item) => item.hasil !== null),
  }
}
