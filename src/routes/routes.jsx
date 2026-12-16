import { PERAN, DAFTAR_PERAN, MENU_PER_PERAN } from '../constants/menu'
import {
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
import Komponen from '../pages/Komponen'

// Halaman fitur per id menu. Id yang belum punya halaman memakai PlaceholderPage.
const HALAMAN_KHUSUS = {
  'opd-unggah': <UnggahKajian />,
  'opd-dokumen-saya': <DokumenSaya />,
  'opd-perbaikan': <PerluPerbaikan />,
  'verifikator-tugas-saya': <TugasSaya />,
  'verifikator-verifikasi': <TugasSaya />,
  'admin_balitbang-dokumen-masuk': <DokumenMasuk />,
  'admin_balitbang-menunggu-persetujuan': <MenungguPersetujuan />,
  'admin_balitbang-terverifikasi': <DokumenTerverifikasi />,
  'admin-komponen': <Komponen />,
}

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
    kunci: 'opd-detail-dokumen',
    path: '/opd/dokumen/:id',
    peran: 'opd',
    elemen: <DetailDokumenOpd />,
  },
  {
    kunci: 'opd-detail-perlu-perbaikan',
    path: '/opd/perlu-perbaikan/:id',
    peran: 'opd',
    elemen: <DetailDokumenOpd />,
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
    grup.item.map((item) => {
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

      return {
        kunci,
        path: item.path,
        peran: halamanPersetujuan ? PERAN_PERSETUJUAN : peran.kunci,
        tolakKe: halamanPersetujuan ? PATH_AKSES_DITOLAK : undefined,
        elemen,
      }
    }),
  ),
)

export { PERAN }
