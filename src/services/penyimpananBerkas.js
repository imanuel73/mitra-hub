// Penyimpanan berkas tiruan untuk pengembangan (berkas asli) memakai
// IndexedDB, BUKAN localStorage. Dokumen/usulan hanya menyimpan file_id
// sebagai rujukan ke berkas di IndexedDB.
//
// PERHATIAN KEAMANAN: IndexedDB di peramban tidak aman dan hanya tiruan.
// Backend asli WAJIB memakai penyimpanan aman (object storage privat),
// memvalidasi ekstensi DAN tipe konten (MIME) di server, serta melayani
// pratinjau/unduhan lewat endpoint terotorisasi. Tidak boleh ada URL berkas
// yang dapat dibuka tanpa otorisasi.

const NAMA_DB = 'mitra-hub-berkas'
const NAMA_STORE = 'berkas'
const VERSI_DB = 1

// Cadangan di memori untuk lingkungan tanpa IndexedDB (misalnya uji Node).
const cadanganMemori = new Map()

function adaIndexedDB() {
  return typeof indexedDB !== 'undefined'
}

function bukaDb() {
  return new Promise((selesai, gagal) => {
    const permintaan = indexedDB.open(NAMA_DB, VERSI_DB)
    permintaan.onupgradeneeded = () => {
      const db = permintaan.result
      if (!db.objectStoreNames.contains(NAMA_STORE)) {
        db.createObjectStore(NAMA_STORE, { keyPath: 'id' })
      }
    }
    permintaan.onsuccess = () => selesai(permintaan.result)
    permintaan.onerror = () =>
      gagal(permintaan.error ?? new Error('Gagal membuka penyimpanan berkas.'))
  })
}

function buatIdBerkas() {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return `file-${crypto.randomUUID()}`
  }
  return `file-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Menyimpan satu berkas (File/Blob) ke IndexedDB dan mengembalikan file_id.
 * Backend asli wajib menyimpan berkas di penyimpanan aman, bukan di peramban.
 */
export async function simpanBerkas(berkas, { nama, tipe } = {}) {
  const blob =
    typeof Blob !== 'undefined' && berkas instanceof Blob ? berkas : null
  if (!blob) {
    throw new Error('Berkas tidak valid untuk disimpan.')
  }
  const id = buatIdBerkas()
  const rekaman = {
    id,
    blob,
    nama: String(nama ?? berkas.name ?? 'berkas').trim() || 'berkas',
    tipe: String(tipe ?? berkas.type ?? 'application/octet-stream').trim(),
    ukuran: Number(blob.size) || 0,
    dibuat: new Date().toISOString(),
  }

  if (!adaIndexedDB()) {
    cadanganMemori.set(id, rekaman)
    return id
  }

  let db
  try {
    db = await bukaDb()
    await new Promise((selesai, gagal) => {
      const transaksi = db.transaction(NAMA_STORE, 'readwrite')
      transaksi.objectStore(NAMA_STORE).put(rekaman)
      transaksi.oncomplete = () => selesai()
      transaksi.onerror = () =>
        gagal(
          transaksi.error ??
            new Error('Berkas gagal disimpan karena penyimpanan peramban penuh.'),
        )
      transaksi.onabort = () =>
        gagal(
          transaksi.error ??
            new Error('Berkas gagal disimpan karena penyimpanan peramban penuh.'),
        )
    })
  } catch (kesalahan) {
    throw new Error(
      kesalahan?.message ||
        'Berkas gagal disimpan karena penyimpanan peramban tidak tersedia.',
    )
  } finally {
    db?.close?.()
  }
  return id
}

/**
 * Mengambil rekaman berkas mentah berdasarkan file_id.
 * Mengembalikan null bila berkas tidak ditemukan.
 */
export async function ambilBerkasMentah(fileId) {
  if (!fileId) return null
  if (cadanganMemori.has(fileId)) {
    return cadanganMemori.get(fileId)
  }
  if (!adaIndexedDB()) return null

  let db
  try {
    db = await bukaDb()
    return await new Promise((selesai) => {
      const transaksi = db.transaction(NAMA_STORE, 'readonly')
      const permintaan = transaksi.objectStore(NAMA_STORE).get(fileId)
      permintaan.onsuccess = () => selesai(permintaan.result ?? null)
      permintaan.onerror = () => selesai(null)
    })
  } catch {
    return null
  } finally {
    db?.close?.()
  }
}
