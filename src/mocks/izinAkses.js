// Data contoh izin akses dokumen Terbatas dan file terbatas (SESI 9).
// Kunci: id dokumen. Nilai: daftar kunci OPD dan/atau email pengguna yang diberi izin.
// Di backend asli, daftar ini berasal dari tabel document_permissions.

export const IZIN_AKSES_CONTOH = {
  'dok-021': {
    opd: ['bappeda-kota'],
    pengguna: [],
  },
  'dok-022': {
    opd: ['dinas-kesehatan'],
    pengguna: [],
  },
}
