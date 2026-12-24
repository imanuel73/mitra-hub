// Alat bantu kata sandi tiruan untuk pengembangan.
//
// HANYA TIRUAN: kata sandi disimpan sebagai hash SHA-256 dengan salt acak
// per pengguna memakai crypto.subtle. Backend asli WAJIB memakai fungsi
// hash khusus kata sandi seperti bcrypt atau argon2 dengan biaya yang tepat,
// serta membandingkan hash secara constant-time di server.

import {
  ATURAN_KATA_SANDI,
  DEFAULT_PASSWORD_AWAL,
} from '../constants/keamanan.js'

const KUNCI_PERCOBAAN = 'mitra-hub-percobaan-kata-sandi'
const encoder = new TextEncoder()

function penyimpananTersedia() {
  return typeof window !== 'undefined' && Boolean(window.localStorage)
}

function keHex(nilai) {
  return Array.from(new Uint8Array(nilai))
    .map((bait) => bait.toString(16).padStart(2, '0'))
    .join('')
}

// Salt acak per pengguna.
export function buatGaram() {
  const acak = new Uint8Array(16)
  globalThis.crypto.getRandomValues(acak)
  return keHex(acak)
}

export async function hashKataSandi(kataSandi, garam) {
  const data = encoder.encode(`${garam}:${kataSandi}`)
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data)
  return keHex(digest)
}

// Perbandingan sederhana di tiruan; backend asli wajib memakai perbandingan
// constant-time melalui library bcrypt/argon2.
export async function cocokKataSandi(kataSandi, garam, hash) {
  if (!garam || !hash) return false
  const hasil = await hashKataSandi(kataSandi, garam)
  return hasil === hash
}

// Menyiapkan hash kata sandi awal untuk akun lama yang belum punya hash.
// Kata sandi awal dipakai agar akun contoh tetap bisa masuk setelah migrasi.
export async function pastikanHashPengguna(pengguna) {
  if (pengguna.kataSandiHash && pengguna.kataSandiGaram) return false
  const garam = buatGaram()
  pengguna.kataSandiGaram = garam
  pengguna.kataSandiHash = await hashKataSandi(DEFAULT_PASSWORD_AWAL, garam)
  if (typeof pengguna.harus_ganti_sandi !== 'boolean') {
    pengguna.harus_ganti_sandi = false
  }
  return true
}

export async function pasangKataSandi(pengguna, kataSandi, { wajibGanti = false } = {}) {
  const garam = buatGaram()
  pengguna.kataSandiGaram = garam
  pengguna.kataSandiHash = await hashKataSandi(kataSandi, garam)
  pengguna.harus_ganti_sandi = wajibGanti
}

function bacaPercobaan() {
  if (!penyimpananTersedia()) return {}
  try {
    const mentah = window.localStorage.getItem(KUNCI_PERCOBAAN)
    if (!mentah) return {}
    const data = JSON.parse(mentah)
    return data && typeof data === 'object' ? data : {}
  } catch {
    return {}
  }
}

function simpanPercobaan(data) {
  if (!penyimpananTersedia()) return
  try {
    window.localStorage.setItem(KUNCI_PERCOBAAN, JSON.stringify(data))
  } catch {
    // Abaikan bila penyimpanan penuh atau tidak tersedia.
  }
}

export function kunciPercobaan(email) {
  return String(email ?? '').trim().toLowerCase()
}

// Status kunci percobaan salah beruntun untuk satu akun.
export function statusPercobaan(kunci) {
  const data = bacaPercobaan()
  const catatan = data[kunci]
  if (!catatan?.sampai) return { terkunci: false, sisaDetik: 0 }
  const sisaMs = catatan.sampai - Date.now()
  if (sisaMs > 0) {
    return { terkunci: true, sisaDetik: Math.ceil(sisaMs / 1000) }
  }
  // Kunci sudah lewat: bersihkan agar hitungan mulai dari awal.
  delete data[kunci]
  simpanPercobaan(data)
  return { terkunci: false, sisaDetik: 0 }
}

// Menambah hitungan percobaan salah. Setelah 5 kali beruntun, akun dikunci
// selama 1 menit.
export function catatPercobaanSalah(kunci) {
  const data = bacaPercobaan()
  const gagal = (data[kunci]?.gagal ?? 0) + 1
  if (gagal >= ATURAN_KATA_SANDI.maksPercobaanSalah) {
    data[kunci] = { gagal: 0, sampai: Date.now() + ATURAN_KATA_SANDI.jedaKunciMs }
    simpanPercobaan(data)
    return { terkunci: true, sisaDetik: Math.ceil(ATURAN_KATA_SANDI.jedaKunciMs / 1000) }
  }
  data[kunci] = { gagal, sampai: 0 }
  simpanPercobaan(data)
  return { terkunci: false, sisaDetik: 0 }
}

export function resetPercobaan(kunci) {
  const data = bacaPercobaan()
  if (!(kunci in data)) return
  delete data[kunci]
  simpanPercobaan(data)
}
