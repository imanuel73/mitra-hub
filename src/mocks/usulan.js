// Data contoh Usulan Kajian untuk pengembangan (fitur terpisah dari alur
// dokumen). Seed hanya dipakai saat localStorage kosong atau diatur ulang.
//
// PERHATIAN DATA PRIBADI: data usulan berisi DATA PRIBADI (nama dan kontak
// pengusul). Backend asli WAJIB menyimpannya dengan aman, membatasi akses
// data kontak dan surat hanya untuk Admin Balitbang, Super Admin, dan
// pengusulnya, serta tidak pernah menampilkannya di repository atau daftar
// publik.
//
// PERHATIAN BERKAS: field `surat` hanya MENYIMPAN METADATA berkas (nama,
// ukuran, tipe). Backend asli WAJIB menyimpan berkas surat di penyimpanan
// aman dan melayani unduhan terotorisasi, bukan di penyimpanan browser.

export const USULAN_CONTOH = [
  {
    id: 'usl-001',
    kode: 'USL-2026-7KQ9X2',
    nama: 'Rina Kusuma',
    kontak: 'rina.kusuma@contoh.id',
    instansi: 'Komunitas Peduli UMKM',
    instansiKunci: '',
    asal: 'tamu',
    pembuatId: null,
    opdPengusul: null,
    usulan:
      'Pendampingan digital untuk pelaku UMKM pasar tradisional agar mampu memasarkan produk secara daring.',
    permasalahan:
      'Banyak pelaku UMKM di pasar tradisional belum memiliki pemahaman pemasaran digital dan akses pelatihan yang terjangkau.',
    sektor: 'ekonomi',
    surat: {
      nama: 'surat-pimpinan-umkm.pdf',
      ukuran: 245760,
      tipe: 'application/pdf',
    },
    persetujuanData: true,
    status: 'baru',
    opdTujuan: '',
    tanggalDiteruskan: null,
    tanggalKirim: '2026-12-18T09:15:00.000Z',
    tanggalDiperbarui: '2026-12-18T09:15:00.000Z',
    rekomendasiOpd: '',
    alasanRekomendasi: '',
    tanggapanOpd: null,
    tanggapanAkhir: null,
    riwayat: [
      {
        status: 'baru',
        catatan: '',
        waktu: '2026-12-18T09:15:00.000Z',
        oleh: 'Rina Kusuma',
        olehId: null,
      },
    ],
  },
  {
    id: 'usl-002',
    kode: 'USL-2026-M4RT8P',
    nama: 'Agus Salim',
    kontak: '081234567890',
    instansi: 'Dinas Pendidikan Kota',
    instansiKunci: 'dinas-pendidikan',
    asal: 'tamu',
    pembuatId: null,
    opdPengusul: null,
    usulan:
      'Kajian kebutuhan angkutan umum sekolah yang aman dan terjangkau bagi siswa.',
    permasalahan:
      'Siswa di wilayah utara kesulitan mencapai sekolah pada jam sibuk karena tidak ada angkutan umum yang memadai.',
    sektor: 'infrastruktur',
    surat: null,
    persetujuanData: true,
    status: 'diteruskan',
    opdTujuan: 'dinas-pu',
    tanggalDiteruskan: '2026-12-12T07:30:00.000Z',
    tanggalKirim: '2026-12-10T03:40:00.000Z',
    tanggalDiperbarui: '2026-12-12T07:30:00.000Z',
    rekomendasiOpd: '',
    alasanRekomendasi: '',
    tanggapanOpd: null,
    tanggapanAkhir: null,
    riwayat: [
      {
        status: 'baru',
        catatan: '',
        waktu: '2026-12-10T03:40:00.000Z',
        oleh: 'Agus Salim',
        olehId: null,
      },
      {
        status: 'diteruskan',
        catatan:
          'Usulan telah diteruskan ke Dinas Pekerjaan Umum dan Penataan Ruang untuk ditindaklanjuti.',
        opdTujuan: 'dinas-pu',
        waktu: '2026-12-12T07:30:00.000Z',
        oleh: 'Dewi Anggraini',
        olehId: 'balitbang@mitrahub.go.id',
      },
    ],
  },
  {
    id: 'usl-003',
    kode: 'USL-2026-W2HN6D',
    nama: 'Andi Prasetyo',
    kontak: 'andi@mitrahub.go.id',
    instansi: 'Dinas Pendidikan Kota',
    instansiKunci: 'dinas-pendidikan',
    asal: 'opd',
    pembuatId: 'andi@mitrahub.go.id',
    opdPengusul: 'dinas-pendidikan',
    usulan:
      'Kajian minat baca pelajar sekolah menengah dan peran perpustakaan daerah.',
    permasalahan:
      'Hasil pemantauan sekolah menunjukkan minat baca pelajar menurun dan perpustakaan daerah belum banyak dimanfaatkan.',
    sektor: 'pendidikan',
    surat: {
      nama: 'surat-kepala-dinas-pendidikan.pdf',
      ukuran: 512000,
      tipe: 'application/pdf',
    },
    persetujuanData: true,
    status: 'ditinjau',
    opdTujuan: '',
    tanggalDiteruskan: null,
    tanggalKirim: '2026-12-14T06:00:00.000Z',
    tanggalDiperbarui: '2026-12-15T02:10:00.000Z',
    rekomendasiOpd: '',
    alasanRekomendasi: '',
    tanggapanOpd: null,
    tanggapanAkhir: null,
    riwayat: [
      {
        status: 'baru',
        catatan: '',
        waktu: '2026-12-14T06:00:00.000Z',
        oleh: 'Andi Prasetyo',
        olehId: 'andi@mitrahub.go.id',
      },
      {
        status: 'ditinjau',
        catatan:
          'Usulan sedang ditinjau kesesuaiannya dengan program kajian Balitbang.',
        waktu: '2026-12-15T02:10:00.000Z',
        oleh: 'Dewi Anggraini',
        olehId: 'balitbang@mitrahub.go.id',
      },
    ],
  },
]
