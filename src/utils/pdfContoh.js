// Pembuat PDF tiruan satu halaman untuk berkas contoh (seed).
// Dipakai hanya saat dokumen contoh belum memiliki berkas sungguhan.
// Berkas contoh dibuat saat dibutuhkan dan tidak disimpan permanen di repo.
// Sengaja tanpa pustaka besar: PDF minimal dengan teks ASCII dan font Helvetica.

function bersihkanTeks(teks) {
  return String(teks ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function potongTeks(teks, batas) {
  const bersih = bersihkanTeks(teks)
  if (bersih.length <= batas) return bersih
  return `${bersih.slice(0, Math.max(0, batas - 3)).trimEnd()}...`
}

function escapePdf(teks) {
  return bersihkanTeks(teks)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
}

/**
 * Membuat Blob PDF satu halaman berisi tulisan "Berkas contoh" dan baris
 * keterangan (misalnya judul, OPD, tahun).
 */
export function buatPdfContoh({ baris = [] } = {}) {
  const daftar = [
    { teks: 'Berkas contoh', ukuran: 22 },
    ...baris
      .map((nilai) => potongTeks(nilai, 88))
      .filter(Boolean)
      .slice(0, 18)
      .map((teks, indeks) => ({ teks, ukuran: indeks === 0 ? 14 : 11 })),
  ]

  let isi = 'BT\n'
  let y = 786
  daftar.forEach((item) => {
    y -= item.ukuran + 16
    if (y < 40) return
    isi += `1 0 0 1 50 ${y} Tm\n/F1 ${item.ukuran} Tf\n(${escapePdf(item.teks)}) Tj\n`
  })
  isi += 'ET\n'

  const objek = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${isi.length} >>\nstream\n${isi}endstream`,
  ]

  let pdf = '%PDF-1.4\n'
  const posisi = [0]
  objek.forEach((badan, indeks) => {
    posisi.push(pdf.length)
    pdf += `${indeks + 1} 0 obj\n${badan}\nendobj\n`
  })

  const posisiXref = pdf.length
  pdf += `xref\n0 ${objek.length + 1}\n0000000000 65535 f \n`
  for (let indeks = 1; indeks <= objek.length; indeks += 1) {
    pdf += `${String(posisi[indeks]).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objek.length + 1} /Root 1 0 R >>\nstartxref\n${posisiXref}\n%%EOF\n`

  return new Blob([pdf], { type: 'application/pdf' })
}
