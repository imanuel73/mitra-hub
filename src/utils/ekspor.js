// Ekspor data ke CSV. Berkas memakai pemisah titik koma dan BOM UTF-8 agar
// rapi saat dibuka di Excel berlokal Indonesia. Ekspor .xlsx asli dan PDF
// memerlukan pustaka khusus atau endpoint backend (belum tersedia).

function amanUntukCsv(nilai) {
  const teks = nilai === null || nilai === undefined ? '' : String(nilai)
  if (/[";\r\n]/.test(teks)) return `"${teks.replaceAll('"', '""')}"`
  return teks
}

export function buatCsv(baris) {
  return baris.map((kolom) => kolom.map(amanUntukCsv).join(';')).join('\r\n')
}

export function namaBerkasCsv(dasar) {
  const tanggal = new Date()
  const bagian = [
    tanggal.getFullYear(),
    String(tanggal.getMonth() + 1).padStart(2, '0'),
    String(tanggal.getDate()).padStart(2, '0'),
  ].join('-')
  return `${dasar}-${bagian}.csv`
}

export function unduhCsv(namaBerkas, baris) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false
  }
  const isi = `\ufeff${buatCsv(baris)}`
  const blob = new Blob([isi], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const tautan = document.createElement('a')
  tautan.href = url
  tautan.download = namaBerkas
  document.body.appendChild(tautan)
  tautan.click()
  document.body.removeChild(tautan)
  URL.revokeObjectURL(url)
  return true
}
