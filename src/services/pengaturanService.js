// Lapisan service pengaturan sistem (SESI 10B), memakai penyimpananContoh.
// Hanya Super Admin yang boleh mengubah pengaturan. Validasi peran di sini
// hanya untuk front end; backend asli WAJIB menegakkan aturan yang sama.
//
// Catatan keamanan berkas: validasi ekstensi di form hanya untuk kenyamanan
// pengguna. Backend asli WAJIB memvalidasi ekstensi DAN tipe konten (MIME)
// berkas, bukan hanya nama file, serta membatasi ukuran di sisi server.

import { PENGATURAN_CONTOH, JENIS_BERKAS, labelJenisBerkas } from '../constants/pengaturan.js'
import { catatAktivitasContoh } from '../mocks/aktivitas.js'
import { salin, tunda } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'

export const UKURAN_MIN_MB = 1
export const UKURAN_MAKS_MB = 100

const KUNCI_DIIZINKAN = new Set(JENIS_BERKAS.map((jenis) => jenis.kunci))

export function normalisasiPengaturan(nilai) {
  const sumber = nilai ?? {}
  const jenis = Array.isArray(sumber.jenisFileDiizinkan)
    ? sumber.jenisFileDiizinkan.filter((kunci) => KUNCI_DIIZINKAN.has(kunci))
    : []
  const jenisFileDiizinkan = ['pdf', ...jenis.filter((kunci) => kunci !== 'pdf')]
  const ukuran = Number(sumber.ukuranMaksMB)
  return {
    jenisFileDiizinkan: [...new Set(jenisFileDiizinkan)],
    ukuranMaksMB:
      Number.isFinite(ukuran) && ukuran >= UKURAN_MIN_MB && ukuran <= UKURAN_MAKS_MB
        ? Math.round(ukuran)
        : 25,
    izinUnduhDefault: Boolean(sumber.izinUnduhDefault),
  }
}

export function validasiPengaturan(data) {
  const daftar = Array.isArray(data?.jenisFileDiizinkan)
    ? data.jenisFileDiizinkan
    : []
  const tidakDikenal = daftar.filter((kunci) => !KUNCI_DIIZINKAN.has(kunci))
  if (tidakDikenal.length > 0) {
    throw new Error('Jenis file yang dipilih tidak dikenal.')
  }
  const unik = [...new Set(daftar)]
  if (!unik.includes('pdf')) {
    throw new Error('PDF wajib diizinkan sebagai format utama publikasi.')
  }
  if (unik.length === 0) {
    throw new Error('Pilih minimal satu jenis file yang diizinkan.')
  }

  const ukuran = Number(data?.ukuranMaksMB)
  if (!Number.isFinite(ukuran)) {
    throw new Error('Ukuran file maksimum wajib diisi dengan angka.')
  }
  if (ukuran < UKURAN_MIN_MB || ukuran > UKURAN_MAKS_MB) {
    throw new Error(
      `Ukuran file maksimum harus antara ${UKURAN_MIN_MB} dan ${UKURAN_MAKS_MB} MB.`,
    )
  }

  const urutan = JENIS_BERKAS.map((jenis) => jenis.kunci)
  return {
    jenisFileDiizinkan: urutan.filter((kunci) => unik.includes(kunci)),
    ukuranMaksMB: Math.round(ukuran),
    izinUnduhDefault: Boolean(data?.izinUnduhDefault),
  }
}

export async function ambilPengaturan() {
  await tunda()
  return salin(normalisasiPengaturan(PENGATURAN_CONTOH))
}

export async function simpanPengaturan(data, aktor) {
  await tunda()
  if (!aktor || !aktor.aktor) {
    throw new Error('Nama pengguna tidak diketahui. Silakan masuk kembali.')
  }
  if (aktor.peran !== 'super_admin') {
    throw new Error('Hanya Super Admin yang dapat mengubah pengaturan sistem.')
  }
  const bersih = validasiPengaturan(data)
  Object.assign(PENGATURAN_CONTOH, bersih)

  const jenis = bersih.jenisFileDiizinkan
    .map((kunci) => labelJenisBerkas(kunci))
    .join(', ')
  catatAktivitasContoh({
    aktor: aktor.aktor,
    peran: aktor.peran,
    aksi: 'ubah_pengaturan',
    dokumenId: null,
    jenisEntitas: 'pengaturan',
    keterangan: `Mengubah pengaturan sistem: jenis file ${jenis}; ukuran maksimum ${bersih.ukuranMaksMB} MB; izin unduh default ${bersih.izinUnduhDefault ? 'diizinkan' : 'tidak diizinkan'}.`,
  })
  simpanDataContoh()
  return salin(bersih)
}

/**
 * Memeriksa berkas pilihan pengguna menurut pengaturan aktif.
 * Hanya memeriksa ekstensi dan ukuran untuk kenyamanan UI.
 * Backend asli WAJIB memeriksa ekstensi dan tipe konten (MIME) berkas.
 */
export function periksaBerkasPengaturan(berkas, pengaturan) {
  if (!berkas) return { boleh: false, alasan: 'Berkas dokumen wajib dipilih.' }
  const aktif = normalisasiPengaturan(pengaturan)
  const nama = String(berkas.name ?? '').toLowerCase()
  const ekstensi = nama.includes('.') ? nama.split('.').pop() : ''
  if (!aktif.jenisFileDiizinkan.includes(ekstensi)) {
    const daftar = aktif.jenisFileDiizinkan
      .map((kunci) => labelJenisBerkas(kunci))
      .join(', ')
    return {
      boleh: false,
      alasan: `Format berkas tidak diizinkan. Gunakan salah satu: ${daftar}.`,
    }
  }
  if (berkas.size > aktif.ukuranMaksMB * 1024 * 1024) {
    return {
      boleh: false,
      alasan: `Ukuran berkas melebihi batas ${aktif.ukuranMaksMB} MB.`,
    }
  }
  return { boleh: true, alasan: '' }
}
