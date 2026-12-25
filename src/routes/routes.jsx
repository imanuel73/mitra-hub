import { PERAN, DAFTAR_PERAN, MENU_PER_PERAN } from '../constants/menu'
import {
  DAFTAR_PERAN as SEMUA_PERAN,
  PERAN_MASTER,
  PERAN_PERSETUJUAN,
  PATH_AKSES_DITOLAK,
} from '../constants/peran'
import PlaceholderPage from '../components/layout/PlaceholderPage'
import DashboardSuperAdmin from '../pages/admin/Dashboard'
import DashboardBalitbang from '../pages/balitbang/Dashboard'
import DashboardVerifikator from '../pages/verifikator/Dashboard'
import DashboardOpd from '../pages/opd/Dashboard'
import UnggahKajian from '../pages/opd/UnggahKajian'
import DokumenSaya from '../pages/opd/DokumenSaya'
import DokumenMasuk from '../pages/balitbang/DokumenMasuk'
import DetailDokumen from '../pages/balitbang/DetailDokumen'
import TugasSaya from '../pages/verifikator/TugasSaya'
import PerluPerbaikan from '../pages/opd/PerluPerbaikan'
import DetailDokumenOpd from '../pages/opd/DetailDokumenOpd'
import MenungguPersetujuan from '../pages/balitbang/MenungguPersetujuan'
import DokumenTerverifikasi from '../pages/balitbang/DokumenTerverifikasi'
import VerifikasiDokumen from '../pages/balitbang/VerifikasiDokumen'
import KurasiKlasifikasi from '../pages/balitbang/KurasiKlasifikasi'
import DetailKurasi from '../pages/balitbang/DetailKurasi'
import PerluPerbaikanAdmin from '../pages/balitbang/PerluPerbaikanAdmin'
import DetailPerluPerbaikan from '../pages/balitbang/DetailPerluPerbaikan'
import UsulanMasuk from '../pages/balitbang/UsulanMasuk'
import DetailUsulan from '../pages/balitbang/DetailUsulan'
import UsulanSaya from '../pages/opd/UsulanSaya'
import AjukanUsulan from '../pages/opd/AjukanUsulan'
import UsulanDiteruskan from '../pages/opd/UsulanDiteruskan'
import DetailUsulanDiteruskan from '../pages/opd/DetailUsulanDiteruskan'
import Komponen from '../pages/Komponen'
import KategoriSektor from '../pages/admin/KategoriSektor'
import JenisDokumen from '../pages/admin/JenisDokumen'
import KataKunciStandar from '../pages/admin/KataKunciStandar'
import DataOpd from '../pages/admin/DataOpd'
import PenggunaHakAkses from '../pages/admin/PenggunaHakAkses'
import RiwayatAktivitas from '../pages/admin/RiwayatAktivitas'
import LaporanStatistik from '../pages/admin/LaporanStatistik'
import PengaturanSistem from '../pages/admin/PengaturanSistem'
import RiwayatPengajuan from '../pages/opd/RiwayatPengajuan'
import RiwayatVerifikasi from '../pages/verifikator/RiwayatVerifikasi'
import RiwayatPerubahanStatus from '../pages/admin/RiwayatPerubahanStatus'
import RepositoryInternal from '../pages/admin/RepositoryInternal'
import MenungguVerifikasi from '../pages/opd/MenungguVerifikasi'
import DokumenTerverifikasiOpd from '../pages/opd/DokumenTerverifikasi'
import ProfilOpd from '../pages/opd/ProfilOpd'
import UbahKataSandi from '../pages/akun/UbahKataSandi'
import Notifikasi from '../pages/Notifikasi'

// Halaman fitur per id menu. Id yang belum punya halaman memakai PlaceholderPage.
const HALAMAN_KHUSUS = {
  'super_admin-repository': <RepositoryInternal />,
  'admin_balitbang-repository': <RepositoryInternal />,
  'opd-unggah': <UnggahKajian />,
  'opd-dokumen-saya': <DokumenSaya />,
  'opd-perbaikan': <PerluPerbaikan />,
  'opd-riwayat': <RiwayatPengajuan />,
  'opd-menunggu': <MenungguVerifikasi />,
  'opd-terverifikasi': <DokumenTerverifikasiOpd />,
  'opd-profil': <ProfilOpd />,
  'opd-usulan-saya': <UsulanSaya />,
  'opd-usulan-diteruskan': <UsulanDiteruskan />,
  'verifikator-tugas-saya': <TugasSaya />,
  'verifikator-verifikasi': <TugasSaya />,
  'verifikator-riwayat': <RiwayatVerifikasi />,
  'admin_balitbang-dokumen-masuk': <DokumenMasuk />,
  'admin_balitbang-verifikasi': <VerifikasiDokumen />,
  'admin_balitbang-kurasi': <KurasiKlasifikasi />,
  'admin_balitbang-perlu-perbaikan': <PerluPerbaikanAdmin />,
  'admin_balitbang-usulan-masuk': <UsulanMasuk />,
  'super_admin-usulan-masuk': <UsulanMasuk />,
  'admin_balitbang-menunggu-persetujuan': <MenungguPersetujuan />,
  'admin_balitbang-terverifikasi': <DokumenTerverifikasi />,
  'admin-komponen': <Komponen />,
  'super_admin-kategori': <KategoriSektor />,
  'admin_balitbang-kategori': <KategoriSektor />,
  'super_admin-jenis-dokumen': <JenisDokumen />,
  'admin_balitbang-jenis-dokumen': <JenisDokumen />,
  'super_admin-kata-kunci': <KataKunciStandar />,
  'admin_balitbang-kata-kunci': <KataKunciStandar />,
  'super_admin-opd': <DataOpd />,
  'admin_balitbang-opd': <DataOpd />,
  'super_admin-pengguna': <PenggunaHakAkses />,
  'admin_balitbang-pengguna': <PenggunaHakAkses />,
  'super_admin-audit': <RiwayatAktivitas />,
  'admin_balitbang-audit': <RiwayatAktivitas />,
  'super_admin-laporan': <LaporanStatistik />,
  'admin_balitbang-laporan': <LaporanStatistik />,
  'super_admin-riwayat-status': <RiwayatPerubahanStatus />,
  'admin_balitbang-riwayat-status': <RiwayatPerubahanStatus />,
  'super_admin-pengaturan': <PengaturanSistem />,
}

// Halaman data master: hanya Admin Balitbang dan Super Admin.
const KUNCI_HALAMAN_MASTER = [
  'super_admin-repository',
  'admin_balitbang-repository',
  'admin_balitbang-verifikasi',
  'admin_balitbang-kurasi',
  'admin_balitbang-perlu-perbaikan',
  'admin_balitbang-usulan-masuk',
  'super_admin-usulan-masuk',
  'super_admin-kategori',
  'admin_balitbang-kategori',
  'super_admin-jenis-dokumen',
  'admin_balitbang-jenis-dokumen',
  'super_admin-kata-kunci',
  'admin_balitbang-kata-kunci',
  'super_admin-opd',
  'admin_balitbang-opd',
  'super_admin-pengguna',
  'admin_balitbang-pengguna',
  'super_admin-audit',
  'admin_balitbang-audit',
  'super_admin-laporan',
  'admin_balitbang-laporan',
  'super_admin-riwayat-status',
  'admin_balitbang-riwayat-status',
]

// Halaman pengaturan sistem: khusus Super Admin.
const KUNCI_HALAMAN_SUPER_ADMIN = ['super_admin-pengaturan']

// Halaman riwayat OPD dan verifikator: peran lain diarahkan ke Akses Ditolak.
const KUNCI_HALAMAN_TOLAK_AKSES = [
  'opd-riwayat',
  'opd-menunggu',
  'opd-terverifikasi',
  'opd-profil',
  'verifikator-riwayat',
]

// Halaman persetujuan: khusus Admin Balitbang dan Super Admin.
const KUNCI_HALAMAN_PERSETUJUAN = [
  'admin_balitbang-menunggu-persetujuan',
  'admin_balitbang-terverifikasi',
]

// Rute di luar menu, tetap dijaga oleh perannya.
export const RUTE_TAMBAHAN = [
  {
    kunci: 'admin_balitbang-detail-dokumen',
    path: '/balitbang/dokumen/:id',
    peran: PERAN_PERSETUJUAN,
    tolakKe: PATH_AKSES_DITOLAK,
    elemen: <DetailDokumen />,
  },
  {
    kunci: 'verifikator-detail-dokumen',
    path: '/verifikator/dokumen/:id',
    peran: 'verifikator',
    elemen: <DetailDokumen />,
  },
  {
    kunci: 'admin_balitbang-detail-kurasi',
    path: '/balitbang/kurasi/:id',
    peran: PERAN_MASTER,
    tolakKe: PATH_AKSES_DITOLAK,
    elemen: <DetailKurasi />,
  },
  {
    kunci: 'admin_balitbang-detail-perlu-perbaikan',
    path: '/balitbang/perlu-perbaikan/:id',
    peran: PERAN_MASTER,
    tolakKe: PATH_AKSES_DITOLAK,
    elemen: <DetailPerluPerbaikan />,
  },
  {
    kunci: 'admin_balitbang-detail-usulan',
    path: '/balitbang/usulan/:id',
    peran: PERAN_MASTER,
    tolakKe: PATH_AKSES_DITOLAK,
    elemen: <DetailUsulan />,
  },
  {
    kunci: 'super_admin-detail-usulan',
    path: '/admin/usulan/:id',
    peran: PERAN_MASTER,
    tolakKe: PATH_AKSES_DITOLAK,
    elemen: <DetailUsulan />,
  },
  {
    kunci: 'opd-detail-dokumen',
    path: '/opd/dokumen/:id',
    peran: 'opd',
    elemen: <DetailDokumenOpd />,
  },
  {
    kunci: 'opd-ajukan-usulan',
    path: '/opd/usulan-saya/ajukan',
    peran: 'opd',
    elemen: <AjukanUsulan />,
  },
  {
    kunci: 'opd-ubah-usulan',
    path: '/opd/usulan-saya/:id/ubah',
    peran: 'opd',
    elemen: <AjukanUsulan />,
  },
  {
    kunci: 'opd-detail-usulan-diteruskan',
    path: '/opd/usulan-diteruskan/:id',
    peran: 'opd',
    elemen: <DetailUsulanDiteruskan />,
  },
  {
    kunci: 'opd-detail-perlu-perbaikan',
    path: '/opd/perlu-perbaikan/:id',
    peran: 'opd',
    elemen: <DetailDokumenOpd />,
  },
  {
    kunci: 'akun-kata-sandi',
    path: '/akun/kata-sandi',
    peran: SEMUA_PERAN.map((peran) => peran.kunci),
    elemen: <UbahKataSandi />,
  },
  {
    kunci: 'semua-notifikasi',
    path: '/notifikasi',
    peran: SEMUA_PERAN.map((peran) => peran.kunci),
    elemen: <Notifikasi />,
  },
]

export const DASHBOARD_PER_PERAN = {
  super_admin: DashboardSuperAdmin,
  admin_balitbang: DashboardBalitbang,
  verifikator: DashboardVerifikator,
  opd: DashboardOpd,
}

export const daftarRute = DAFTAR_PERAN.flatMap((peran) =>
  (MENU_PER_PERAN[peran.kunci] ?? []).flatMap((grup) =>
    grup.item
      .filter(
        (item) =>
          !RUTE_TAMBAHAN.some((rute) => rute.path === item.path),
      )
      .map((item) => {
      const Dashboard = DASHBOARD_PER_PERAN[peran.kunci]
      const elemen =
        item.id === 'dashboard' ? (
          <Dashboard />
        ) : HALAMAN_KHUSUS[`${peran.kunci}-${item.id}`] ? (
          HALAMAN_KHUSUS[`${peran.kunci}-${item.id}`]
        ) : (
          <PlaceholderPage
            judul={item.label}
            keterangan={item.keterangan}
            peran={peran}
          />
        )

      const kunci = `${peran.kunci}-${item.id}`
      const halamanPersetujuan = KUNCI_HALAMAN_PERSETUJUAN.includes(kunci)
      const halamanMaster = KUNCI_HALAMAN_MASTER.includes(kunci)
      const halamanSuperAdmin = KUNCI_HALAMAN_SUPER_ADMIN.includes(kunci)
      const halamanTolakAkses = KUNCI_HALAMAN_TOLAK_AKSES.includes(kunci)

      return {
        kunci,
        path: item.path,
        peran: halamanPersetujuan
          ? PERAN_PERSETUJUAN
          : halamanSuperAdmin
            ? 'super_admin'
            : halamanMaster
              ? PERAN_MASTER
              : peran.kunci,
        tolakKe:
          halamanPersetujuan ||
          halamanMaster ||
          halamanSuperAdmin ||
          halamanTolakAkses
            ? PATH_AKSES_DITOLAK
            : undefined,
        elemen,
      }
    }),
  ),
)

export { PERAN }
