// Struktur menu per peran (spesifikasi bagian 10).
// Ikon memakai set Lucide. Semua label dalam Bahasa Indonesia.

import { PERAN, cariPeranDariPath } from './peran'
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  FileWarning,
  Files,
  KeyRound,
  FolderOpen,
  FolderTree,
  History,
  Inbox,
  LayoutDashboard,
  Lightbulb,
  RotateCcw,
  Settings,
  ShieldCheck,
  Tags,
  Upload,
  UserRound,
  Users,
  Building2,
  BookOpenCheck,
  Component,
} from 'lucide-react'

export { PERAN, cariPeranDariPath }

export const MENU_PER_PERAN = {
  super_admin: [
    {
      judul: 'Utama',
      item: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          path: '/admin/dashboard',
          ikon: LayoutDashboard,
          keterangan: 'Ringkasan kondisi repository dan antrean kerja.',
        },
        {
          id: 'repository',
          label: 'Repository Dokumen',
          path: '/admin/repository',
          ikon: FolderOpen,
          keterangan: 'Cari dan telusuri seluruh dokumen.',
        },
        {
          id: 'usulan-masuk',
          label: 'Usulan Masuk',
          path: '/admin/usulan',
          awalan: '/admin/usulan/',
          ikon: Lightbulb,
          keterangan: 'Tinjau usulan kajian dari masyarakat.',
        },
      ],
    },
    {
      judul: 'Sistem',
      item: [
        {
          id: 'pengguna',
          label: 'Pengguna dan Hak Akses',
          path: '/admin/pengguna',
          ikon: Users,
          keterangan: 'Kelola akun dan peran pengguna.',
        },
        {
          id: 'opd',
          label: 'Data OPD',
          path: '/admin/opd',
          ikon: Building2,
          keterangan: 'Kelola data organisasi perangkat daerah.',
        },
        {
          id: 'kategori',
          label: 'Kategori dan Sektor',
          path: '/admin/kategori',
          ikon: FolderTree,
          keterangan: 'Kelola sektor dan subkategori.',
        },
        {
          id: 'jenis-dokumen',
          label: 'Jenis Dokumen',
          path: '/admin/jenis-dokumen',
          ikon: FileText,
          keterangan: 'Kelola jenis dokumen kajian.',
        },
        {
          id: 'kata-kunci',
          label: 'Kata Kunci Standar',
          path: '/admin/kata-kunci',
          ikon: KeyRound,
          keterangan: 'Kelola daftar kata kunci standar.',
        },
        {
          id: 'audit',
          label: 'Riwayat Aktivitas',
          path: '/admin/riwayat-aktivitas',
          ikon: History,
          keterangan: 'Jejak tindakan pengguna dalam sistem.',
        },
        {
          id: 'riwayat-status',
          label: 'Riwayat Perubahan Status',
          path: '/admin/riwayat-status',
          ikon: History,
          keterangan: 'Riwayat perubahan status seluruh dokumen.',
        },
        {
          id: 'laporan',
          label: 'Laporan dan Statistik',
          path: '/admin/laporan',
          ikon: BarChart3,
          keterangan: 'Ringkasan statistik kajian daerah.',
        },
        {
          id: 'pengaturan',
          label: 'Pengaturan Sistem',
          path: '/admin/pengaturan',
          ikon: Settings,
          keterangan: 'Konfigurasi publikasi dan sistem.',
        },
        {
          id: 'komponen',
          label: 'Komponen UI',
          path: '/komponen',
          ikon: Component,
          keterangan: 'Contoh komponen antarmuka untuk pengembangan.',
        },
      ],
    },
  ],

  admin_balitbang: [
    {
      judul: 'Utama',
      item: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          path: '/balitbang/dashboard',
          ikon: LayoutDashboard,
          keterangan: 'Ringkasan dokumen masuk dan antrean verifikasi.',
        },
        {
          id: 'repository',
          label: 'Repository Dokumen',
          path: '/balitbang/repository',
          ikon: FolderOpen,
          keterangan: 'Cari dan telusuri seluruh dokumen.',
        },
        {
          id: 'usulan-masuk',
          label: 'Usulan Masuk',
          path: '/balitbang/usulan',
          awalan: '/balitbang/usulan/',
          ikon: Lightbulb,
          keterangan: 'Tinjau usulan kajian dari masyarakat.',
        },
      ],
    },
    {
      judul: 'Alur Dokumen',
      item: [
        {
          id: 'dokumen-masuk',
          label: 'Dokumen Masuk',
          path: '/balitbang/dokumen-masuk',
          awalan: '/balitbang/dokumen/',
          ikon: Inbox,
          keterangan: 'Dokumen baru dari OPD.',
        },
        {
          id: 'verifikasi',
          label: 'Verifikasi Dokumen',
          path: '/balitbang/verifikasi',
          ikon: ClipboardCheck,
          keterangan: 'Periksa dokumen dan isi checklist.',
        },
        {
          id: 'kurasi',
          label: 'Kurasi dan Klasifikasi',
          path: '/balitbang/kurasi',
          awalan: '/balitbang/kurasi/',
          ikon: Tags,
          keterangan: 'Tempatkan dokumen pada kategori yang tepat.',
        },
        {
          id: 'menunggu-persetujuan',
          label: 'Menunggu Persetujuan',
          path: '/balitbang/menunggu-persetujuan',
          ikon: Clock,
          keterangan: 'Dokumen yang menunggu persetujuan publikasi.',
        },
        {
          id: 'terverifikasi',
          label: 'Dokumen Terverifikasi',
          path: '/balitbang/terverifikasi',
          ikon: CheckCircle2,
          keterangan: 'Dokumen yang lolos pemeriksaan.',
        },
        {
          id: 'perlu-perbaikan',
          label: 'Dokumen Perlu Perbaikan',
          path: '/balitbang/perlu-perbaikan',
          awalan: '/balitbang/perlu-perbaikan/',
          ikon: FileWarning,
          keterangan: 'Dokumen yang dikembalikan ke OPD.',
        },
      ],
    },
    {
      judul: 'Pengelolaan',
      item: [
        {
          id: 'kategori',
          label: 'Kategori dan Sektor',
          path: '/balitbang/kategori',
          ikon: FolderTree,
          keterangan: 'Kelola sektor dan subkategori.',
        },
        {
          id: 'jenis-dokumen',
          label: 'Jenis Dokumen',
          path: '/balitbang/jenis-dokumen',
          ikon: FileText,
          keterangan: 'Kelola jenis dokumen kajian.',
        },
        {
          id: 'kata-kunci',
          label: 'Kata Kunci Standar',
          path: '/balitbang/kata-kunci',
          ikon: KeyRound,
          keterangan: 'Kelola daftar kata kunci standar.',
        },
        {
          id: 'opd',
          label: 'Data OPD',
          path: '/balitbang/opd',
          ikon: Building2,
          keterangan: 'Daftar organisasi perangkat daerah.',
        },
        {
          id: 'pengguna',
          label: 'Pengguna dan Hak Akses',
          path: '/balitbang/pengguna',
          ikon: Users,
          keterangan: 'Kelola akun dan peran pengguna.',
        },
        {
          id: 'audit',
          label: 'Riwayat Aktivitas',
          path: '/balitbang/riwayat-aktivitas',
          ikon: History,
          keterangan: 'Jejak tindakan pengguna dalam sistem.',
        },
        {
          id: 'riwayat-status',
          label: 'Riwayat Perubahan Status',
          path: '/balitbang/riwayat-status',
          ikon: History,
          keterangan: 'Riwayat perubahan status seluruh dokumen.',
        },
        {
          id: 'laporan',
          label: 'Laporan dan Statistik',
          path: '/balitbang/laporan',
          ikon: BarChart3,
          keterangan: 'Ringkasan statistik kajian daerah.',
        },
      ],
    },
  ],

  verifikator: [
    {
      judul: 'Pekerjaan Saya',
      item: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          path: '/verifikator/dashboard',
          ikon: LayoutDashboard,
          keterangan: 'Ringkasan tugas pemeriksaan Anda.',
        },
        {
          id: 'tugas-saya',
          label: 'Tugas Saya',
          path: '/verifikator/tugas-saya',
          awalan: '/verifikator/dokumen/',
          ikon: ClipboardCheck,
          keterangan: 'Dokumen yang ditugaskan kepada Anda.',
        },
        {
          id: 'verifikasi',
          label: 'Verifikasi',
          path: '/verifikator/verifikasi',
          ikon: BookOpenCheck,
          keterangan: 'Checklist pemeriksaan dan catatan',
        },
        {
          id: 'riwayat',
          label: 'Riwayat',
          path: '/verifikator/riwayat',
          ikon: ShieldCheck,
          keterangan: 'Riwayat verifikasi yang sudah selesai.',
        },
      ],
    },
  ],

  opd: [
    {
      judul: 'Utama',
      item: [
        {
          id: 'dashboard',
          label: 'Dashboard OPD',
          path: '/opd/dashboard',
          ikon: LayoutDashboard,
          keterangan: 'Ringkasan pengajuan dokumen OPD Anda.',
        },
        {
          id: 'unggah',
          label: 'Unggah Kajian',
          path: '/opd/unggah-kajian',
          ikon: Upload,
          keterangan: 'Kirim dokumen kajian baru.',
        },
        {
          id: 'dokumen-saya',
          label: 'Dokumen Saya',
          path: '/opd/dokumen-saya',
          awalan: '/opd/dokumen/',
          ikon: Files,
          keterangan: 'Semua dokumen milik OPD Anda.',
        },
        {
          id: 'usulan-saya',
          label: 'Usulan Saya',
          path: '/opd/usulan-saya',
          awalan: '/opd/usulan-saya/',
          ikon: Lightbulb,
          keterangan: 'Ajukan usulan kajian dan lihat statusnya.',
        },
        {
          id: 'usulan-diteruskan',
          label: 'Usulan Diteruskan',
          path: '/opd/usulan-diteruskan',
          awalan: '/opd/usulan-diteruskan/',
          ikon: Inbox,
          keterangan: 'Usulan dari masyarakat yang diteruskan kepada OPD Anda.',
        },
      ],
    },
    {
      judul: 'Status',
      item: [
        {
          id: 'menunggu',
          label: 'Menunggu Verifikasi',
          path: '/opd/menunggu-verifikasi',
          ikon: Clock,
          keterangan: 'Dokumen yang sedang menunggu pemeriksaan.',
        },
        {
          id: 'perbaikan',
          label: 'Perlu Perbaikan',
          path: '/opd/perlu-perbaikan',
          awalan: '/opd/perlu-perbaikan/',
          ikon: RotateCcw,
          keterangan: 'Dokumen dengan catatan perbaikan.',
        },
        {
          id: 'terverifikasi',
          label: 'Dokumen Terverifikasi',
          path: '/opd/terverifikasi',
          ikon: CheckCircle2,
          keterangan: 'Dokumen yang sudah terverifikasi.',
        },
        {
          id: 'riwayat',
          label: 'Riwayat Pengajuan',
          path: '/opd/riwayat-pengajuan',
          ikon: History,
          keterangan: 'Perjalanan setiap pengajuan dokumen.',
        },
      ],
    },
    {
      judul: 'Akun',
      item: [
        {
          id: 'profil',
          label: 'Profil OPD',
          path: '/opd/profil',
          ikon: UserRound,
          keterangan: 'Identitas dan kontak OPD.',
        },
        {
          id: 'kata-sandi',
          label: 'Ubah Kata Sandi',
          path: '/akun/kata-sandi',
          ikon: KeyRound,
          keterangan: 'Ganti kata sandi akun Anda.',
        },
      ],
    },
  ],
}

export const DAFTAR_PERAN = Object.values(PERAN)

export const SEMUA_MENU = DAFTAR_PERAN.flatMap((peran) =>
  MENU_PER_PERAN[peran.kunci].flatMap((grup) =>
    grup.item.map((item) => ({ ...item, peran: peran.kunci })),
  ),
)

export function cariMenuDariPath(pathname) {
  const tepat = SEMUA_MENU.find((item) => item.path === pathname)
  if (tepat) return tepat
  return (
    SEMUA_MENU.find(
      (item) => item.awalan && pathname.startsWith(item.awalan),
    ) ?? null
  )
}
