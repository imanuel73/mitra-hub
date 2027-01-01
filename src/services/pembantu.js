// Pembantu kecil untuk lapisan service tiruan.
// Ganti isi service dengan panggilan HTTP saat backend tersedia.

export const JEDA_TIRUAN = 180

export function tunda(jeda = JEDA_TIRUAN) {
  return new Promise((selesai) => {
    setTimeout(selesai, jeda)
  })
}

export function salin(nilai) {
  return nilai == null ? nilai : JSON.parse(JSON.stringify(nilai))
}

export function keHurufKecil(nilai) {
  return String(nilai ?? '').trim().toLowerCase()
}

// Hasil halaman seragam untuk semua daftar.
export function buatHalaman(data, { halaman = 1, perHalaman = 10 } = {}) {
  const ukuran = Math.max(1, Number(perHalaman) || 10)
  const total = data.length
  const totalHalaman = Math.max(1, Math.ceil(total / ukuran))
  const halamanAktif = Math.min(Math.max(1, Number(halaman) || 1), totalHalaman)
  const mulai = (halamanAktif - 1) * ukuran
  return {
    data: salin(data.slice(mulai, mulai + ukuran)),
    total,
    halaman: halamanAktif,
    totalHalaman,
    perHalaman: ukuran,
  }
}
