// Peran pengguna (spesifikasi bagian 4).

export const PERAN = {
  super_admin: {
    kunci: 'super_admin',
    label: 'Super Admin',
    labelPendek: 'Super Admin',
    singkatan: 'SA',
    deskripsi: 'Mengelola pengguna, OPD, kategori, dan konfigurasi sistem.',
    prefix: '/admin',
    dashboardPath: '/admin/dashboard',
  },
  admin_balitbang: {
    kunci: 'admin_balitbang',
    label: 'Admin Balitbang',
    labelPendek: 'Balitbang',
    singkatan: 'AB',
    deskripsi: 'Mengelola dokumen, kurasi, dan persetujuan publikasi.',
    prefix: '/balitbang',
    dashboardPath: '/balitbang/dashboard',
  },
  verifikator: {
    kunci: 'verifikator',
    label: 'Verifikator',
    labelPendek: 'Verifikator',
    singkatan: 'VF',
    deskripsi: 'Memeriksa dokumen yang ditugaskan dan memberi catatan.',
    prefix: '/verifikator',
    dashboardPath: '/verifikator/dashboard',
  },
  opd: {
    kunci: 'opd',
    label: 'Operator OPD',
    labelPendek: 'OPD',
    singkatan: 'OP',
    deskripsi: 'Mengunggah kajian dan menindaklanjuti catatan perbaikan.',
    prefix: '/opd',
    dashboardPath: '/opd/dashboard',
  },
}

export const DAFTAR_PERAN = Object.values(PERAN)

// Peran yang berwenang membuka halaman persetujuan publikasi.
export const PERAN_PERSETUJUAN = ['admin_balitbang', 'super_admin']

// Peran yang berwenang mengelola data master dan pengguna.
export const PERAN_MASTER = ['admin_balitbang', 'super_admin']

// Alamat halaman penolakan akses.
export const PATH_AKSES_DITOLAK = '/akses-ditolak'

// Alamat halaman persetujuan (termasuk detail dokumen Balitbang).
export function butuhPeranPersetujuan(pathname) {
  return (
    pathname === '/balitbang/menunggu-persetujuan' ||
    pathname === '/balitbang/terverifikasi' ||
    pathname.startsWith('/balitbang/dokumen/')
  )
}

// Peran default saat aplikasi dibuka.
export const PERAN_DEFAULT = 'admin_balitbang'

export function cariPeranDariPath(pathname) {
  return (
    DAFTAR_PERAN.find(
      (peran) =>
        pathname === peran.prefix || pathname.startsWith(`${peran.prefix}/`),
    ) ?? PERAN[PERAN_DEFAULT]
  )
}
