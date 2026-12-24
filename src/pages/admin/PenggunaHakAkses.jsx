import { useState } from 'react'
import { Plus } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import ConfirmModal from '../../components/ui/ConfirmModal'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Modal from '../../components/ui/Modal'
import Notifikasi from '../../components/ui/Notifikasi'
import PilihFilter from '../../components/ui/PilihFilter'
import StatusAktifBadge from '../../components/ui/StatusAktifBadge'
import TabelData from '../../components/ui/TabelData'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { DAFTAR_PERAN, PERAN } from '../../constants/peran'
import {
  DEFAULT_PASSWORD_AWAL,
  PESAN_KATA_SANDI_AWAL_SISTEM,
} from '../../constants/keamanan'
import {
  aturAktifPengguna,
  aturUlangKataSandi,
  daftarPengguna,
  tambahPengguna,
  ubahPengguna,
} from '../../services/penggunaService'
import { daftarOpd } from '../../services/masterDataService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

const PERAN_DILINDUNGI = ['super_admin', 'admin_balitbang']

function buatAktor(pengguna) {
  return { aktor: pengguna?.nama, peran: pengguna?.peran, email: pengguna?.email }
}

function FormPengguna({ mode, awal, daftarOpdAktif, aktor, onSimpan, onBatal }) {
  const superAdmin = aktor.peran === 'super_admin'
  const akunSendiri =
    mode === 'ubah' &&
    String(awal?.email ?? '').toLowerCase() === String(aktor.email ?? '').toLowerCase()

  const [nilai, setNilai] = useState({
    nama: awal?.nama ?? '',
    email: awal?.email ?? '',
    peran: awal?.peran ?? 'opd',
    opd: awal?.opd ?? '',
  })
  const [galat, setGalat] = useState('')
  const [proses, setProses] = useState(false)

  const ubah = (kunci) => (event) => {
    setNilai((sebelumnya) => ({ ...sebelumnya, [kunci]: event.target.value }))
    setGalat('')
  }

  const opsiPeran = DAFTAR_PERAN.filter(
    (peran) => superAdmin || !PERAN_DILINDUNGI.includes(peran.kunci),
  )
  const opsiOpd = daftarOpdAktif.filter(
    (opd) => opd.aktif !== false || opd.kunci === nilai.opd,
  )

  const kirim = async (event) => {
    event.preventDefault()
    if (!nilai.nama.trim()) return setGalat('Nama pengguna wajib diisi.')
    if (!nilai.email.trim()) return setGalat('Email wajib diisi.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai.email.trim())) {
      return setGalat('Format email tidak valid.')
    }
    if (!nilai.peran) return setGalat('Peran pengguna wajib dipilih.')
    if (nilai.peran === 'opd' && !nilai.opd) {
      return setGalat('Operator OPD wajib terhubung ke satu OPD.')
    }

    setProses(true)
    setGalat('')
    try {
      await onSimpan({
        ...nilai,
        email: mode === 'ubah' ? awal.email : nilai.email,
        opd: nilai.peran === 'opd' ? nilai.opd : null,
      })
    } catch (kesalahan) {
      setGalat(kesalahan.message)
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="pengguna-nama" className="mb-1.5 block text-sm font-semibold text-ink">
            Nama pengguna <span className="text-accent">*</span>
          </label>
          <input
            id="pengguna-nama"
            type="text"
            value={nilai.nama}
            onChange={ubah('nama')}
            placeholder="Contoh: Siti Rahmawati"
            className={KELAS_INPUT}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="pengguna-email" className="mb-1.5 block text-sm font-semibold text-ink">
            Email <span className="text-accent">*</span>
          </label>
          <input
            id="pengguna-email"
            type="email"
            value={nilai.email}
            onChange={ubah('email')}
            disabled={mode === 'ubah'}
            placeholder="nama@mitrahub.go.id"
            className={`${KELAS_INPUT} disabled:cursor-not-allowed disabled:bg-surface-muted/60`}
          />
          {mode === 'ubah' && (
            <p className="mt-1.5 text-xs text-ink-muted">
              Email dipakai sebagai identitas akun dan tidak dapat diubah.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="pengguna-peran" className="mb-1.5 block text-sm font-semibold text-ink">
            Peran <span className="text-accent">*</span>
          </label>
          <select
            id="pengguna-peran"
            value={nilai.peran}
            onChange={ubah('peran')}
            disabled={akunSendiri}
            className={`${KELAS_INPUT} cursor-pointer disabled:cursor-not-allowed disabled:bg-surface-muted/60`}
          >
            {opsiPeran.map((peran) => (
              <option key={peran.kunci} value={peran.kunci}>
                {peran.label}
              </option>
            ))}
          </select>
          {akunSendiri && (
            <p className="mt-1.5 text-xs text-ink-muted">
              Anda tidak dapat menurunkan atau mengubah peran akun sendiri.
            </p>
          )}
          {!superAdmin && (
            <p className="mt-1.5 text-xs text-ink-muted">
              Hanya Super Admin yang dapat membuat atau mengubah peran Super Admin
              dan Admin Balitbang.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="pengguna-opd" className="mb-1.5 block text-sm font-semibold text-ink">
            OPD {nilai.peran === 'opd' && <span className="text-accent">*</span>}
          </label>
          <select
            id="pengguna-opd"
            value={nilai.opd ?? ''}
            onChange={ubah('opd')}
            disabled={nilai.peran !== 'opd'}
            className={`${KELAS_INPUT} cursor-pointer disabled:cursor-not-allowed disabled:bg-surface-muted/60`}
          >
            <option value="">{nilai.peran === 'opd' ? 'Pilih OPD' : 'Tidak berlaku'}</option>
            {opsiOpd.map((opd) => (
              <option key={opd.kunci} value={opd.kunci}>
                {opd.nama}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-ink-muted">
            Operator OPD wajib terhubung ke satu OPD. Peran lain tidak.
          </p>
        </div>
      </div>
      {mode === 'tambah' && (
        <p className="rounded-xl border border-line bg-app px-3 py-2 text-xs leading-relaxed text-ink-muted">
          {PESAN_KATA_SANDI_AWAL_SISTEM}
        </p>
      )}
      {galat && (
        <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-400">
          {galat}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button varian="kedua" onClick={onBatal} disabled={proses}>
          Batal
        </Button>
        <Button type="submit" disabled={proses}>
          {proses ? 'Menyimpan…' : mode === 'tambah' ? 'Tambah Pengguna' : 'Simpan Perubahan'}
        </Button>
      </div>
    </form>
  )
}

export default function PenggunaHakAkses() {
  const { pengguna } = useAuth()
  const aktor = buatAktor(pengguna)
  const superAdmin = pengguna?.peran === 'super_admin'

  const [cari, setCari] = useState('')
  const [filterPeran, setFilterPeran] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [versi, setVersi] = useState(0)
  const [notifikasi, setNotifikasi] = useState(null)
  const [modal, setModal] = useState(null)
  const [konfirmasi, setKonfirmasi] = useState(null)
  const [kataSandiAwal, setKataSandiAwal] = useState(null)
  const [sedangProses, setSedangProses] = useState(false)

  const { data, memuat, galat } = useMuatData(async () => {
    const [penggunaSemua, opdAktif] = await Promise.all([
      daftarPengguna(),
      daftarOpd({ aktif: true }),
    ])
    return { penggunaSemua, opdAktif }
  }, [versi])

  const kueri = cari.trim().toLowerCase()
  const daftar = (data?.penggunaSemua ?? []).filter((item) => {
    if (filterPeran && item.peran !== filterPeran) return false
    if (statusFilter === 'aktif' && !item.aktif) return false
    if (statusFilter === 'nonaktif' && item.aktif) return false
    if (!kueri) return true
    return [item.nama, item.email, PERAN[item.peran]?.label, item.opdNama]
      .join(' ')
      .toLowerCase()
      .includes(kueri)
  })

  const akunSendiri = (item) =>
    String(item.email ?? '').toLowerCase() ===
    String(pengguna?.email ?? '').toLowerCase()

  const bolehKelola = (item) =>
    superAdmin || !PERAN_DILINDUNGI.includes(item.peran)

  const jalankanLangsung = async (aksi, pesanSukses) => {
    setSedangProses(true)
    try {
      await aksi()
      setNotifikasi({ jenis: 'sukses', teks: pesanSukses })
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
    } finally {
      setSedangProses(false)
    }
  }

  const jalankanKonfirmasi = async () => {
    if (!konfirmasi) return
    const tampilkanKataSandiAwal = konfirmasi.tampilkanKataSandiAwal ?? null
    setSedangProses(true)
    try {
      const hasil = await konfirmasi.aksi()
      setNotifikasi({
        jenis: 'sukses',
        teks:
          typeof hasil === 'string'
            ? hasil
            : hasil?.pesan ?? konfirmasi.pesanSukses,
      })
      setVersi((nilai) => nilai + 1)
      setKonfirmasi(null)
      if (tampilkanKataSandiAwal) setKataSandiAwal(tampilkanKataSandiAwal)
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
      setKonfirmasi(null)
    } finally {
      setSedangProses(false)
    }
  }

  const simpan = async (nilai) => {
    if (modal.mode === 'tambah') {
      const penggunaBaru = await tambahPengguna(nilai, aktor)
      setNotifikasi({
        jenis: 'sukses',
        teks: `Pengguna "${nilai.nama.trim()}" ditambahkan.`,
      })
      setKataSandiAwal({
        nama: penggunaBaru.nama,
        email: penggunaBaru.email,
      })
    } else {
      await ubahPengguna(modal.item.email, nilai, aktor)
      setNotifikasi({ jenis: 'sukses', teks: `Pengguna "${nilai.nama.trim()}" diperbarui.` })
    }
    setModal(null)
    setVersi((nilai) => nilai + 1)
  }

  const kolom = [
    {
      kunci: 'nama',
      label: 'Nama',
      render: (item) => (
        <div className="min-w-32">
          <p className="font-semibold text-ink">{item.nama}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{item.email}</p>
        </div>
      ),
    },
    {
      kunci: 'peran',
      label: 'Peran',
      nilai: (item) => PERAN[item.peran]?.label ?? item.peran,
      render: (item) => (
        <span className="text-xs font-semibold text-ink">
          {PERAN[item.peran]?.label ?? item.peran}
        </span>
      ),
    },
    {
      kunci: 'opdNama',
      label: 'OPD',
      nilai: (item) => item.opdNama ?? '',
      render: (item) => (
        <span className="text-xs text-ink">
          {item.peran === 'opd' ? item.opdNama ?? item.opd ?? '—' : '—'}
        </span>
      ),
    },
    {
      kunci: 'aktif',
      label: 'Status',
      nilai: (item) => (item.aktif ? 1 : 0),
      render: (item) => <StatusAktifBadge aktif={item.aktif} />,
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (item) => {
        const bisa = bolehKelola(item)
        return (
          <div className="flex flex-wrap justify-end gap-1">
            <Button
              varian="halus"
              ukuran="kecil"
              disabled={!bisa}
              title={bisa ? 'Ubah pengguna' : 'Hanya Super Admin yang dapat mengubah akun ini'}
              onClick={() => setModal({ mode: 'ubah', item })}
            >
              Ubah
            </Button>
            {item.aktif ? (
              <Button
                varian="halus"
                ukuran="kecil"
                disabled={!bisa || akunSendiri(item)}
                title={
                  akunSendiri(item)
                    ? 'Anda tidak dapat menonaktifkan akun sendiri'
                    : bisa
                      ? 'Nonaktifkan pengguna'
                      : 'Hanya Super Admin yang dapat mengubah akun ini'
                }
                onClick={() =>
                  setKonfirmasi({
                    judul: 'Nonaktifkan pengguna?',
                    keterangan: `Akun "${item.nama}" (${item.email}) tidak dapat masuk setelah dinonaktifkan.`,
                    labelKonfirmasi: 'Nonaktifkan',
                    aksi: () => aturAktifPengguna(item.email, false, aktor),
                    pesanSukses: `Pengguna "${item.nama}" dinonaktifkan.`,
                  })
                }
              >
                Nonaktifkan
              </Button>
            ) : (
              <Button
                varian="halus"
                ukuran="kecil"
                disabled={!bisa}
                title={bisa ? 'Aktifkan pengguna' : 'Hanya Super Admin yang dapat mengubah akun ini'}
                onClick={() =>
                  jalankanLangsung(
                    () => aturAktifPengguna(item.email, true, aktor),
                    `Pengguna "${item.nama}" diaktifkan.`,
                  )
                }
              >
                Aktifkan
              </Button>
            )}
            <Button
              varian="halus"
              ukuran="kecil"
              disabled={!bisa}
              title={
                bisa
                  ? 'Atur ulang kata sandi (tiruan)'
                  : 'Hanya Super Admin yang dapat mengubah akun ini'
              }
              onClick={() =>
                setKonfirmasi({
                  judul: 'Atur ulang kata sandi?',
                  keterangan: `Kata sandi akun "${item.nama}" (${item.email}) akan diatur ulang ke kata sandi awal. Pengguna wajib menggantinya saat berikutnya masuk.`,
                  labelKonfirmasi: 'Atur Ulang',
                  aksi: () => aturUlangKataSandi(item.email, aktor),
                  tampilkanKataSandiAwal: {
                    nama: item.nama,
                    email: item.email,
                  },
                })
              }
            >
              Atur Ulang Kata Sandi
            </Button>
          </div>
        )
      },
    },
  ]

  return (
    <>
      <PageHeader
        label="Pengguna dan Hak Akses"
        judul="Kelola pengguna dan hak akses"
        keterangan="Hanya Super Admin yang dapat membuat atau mengubah peran Super Admin dan Admin Balitbang. Pengguna tidak dapat menonaktifkan atau menurunkan peran akunnya sendiri."
        aksi={
          <Button Ikon={Plus} onClick={() => setModal({ mode: 'tambah' })}>
            Tambah Pengguna
          </Button>
        }
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <label htmlFor="cari-pengguna" className="sr-only">
            Cari pengguna
          </label>
          <KotakPencarian
            id="cari-pengguna"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari nama, email, peran, atau OPD…"
          />
        </div>
        <PilihFilter
          label="Peran"
          nilai={filterPeran}
          onUbah={setFilterPeran}
          opsi={DAFTAR_PERAN.map((peran) => ({
            nilai: peran.kunci,
            label: peran.label,
          }))}
          semua="Semua peran"
        />
        <PilihFilter
          label="Status"
          nilai={statusFilter}
          onUbah={setStatusFilter}
          opsi={[
            { nilai: 'aktif', label: 'Aktif' },
            { nilai: 'nonaktif', label: 'Nonaktif' },
          ]}
          semua="Semua status"
        />
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Data pengguna gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat data pengguna…
        </div>
      ) : (
        <TabelData
          kolom={kolom}
          data={daftar}
          kunciBaris="email"
          pesanKosong="Tidak ada pengguna yang sesuai."
        />
      )}

      <Modal
        terbuka={Boolean(modal)}
        onTutup={() => setModal(null)}
        judul={modal?.mode === 'tambah' ? 'Tambah pengguna' : 'Ubah pengguna'}
        lebar="max-w-2xl"
      >
        {modal && (
          <FormPengguna
            mode={modal.mode}
            awal={modal.item}
            daftarOpdAktif={data?.opdAktif ?? []}
            aktor={aktor}
            onSimpan={simpan}
            onBatal={() => setModal(null)}
          />
        )}
      </Modal>

      <ConfirmModal
        terbuka={Boolean(konfirmasi)}
        onTutup={() => setKonfirmasi(null)}
        judul={konfirmasi?.judul}
        keterangan={konfirmasi?.keterangan}
        labelKonfirmasi={konfirmasi?.labelKonfirmasi}
        onKonfirmasi={jalankanKonfirmasi}
        sedangProses={sedangProses}
      />

      <Modal
        terbuka={Boolean(kataSandiAwal)}
        onTutup={() => setKataSandiAwal(null)}
        judul="Kata sandi awal akun"
        keterangan={`Sampaikan kata sandi awal ini kepada ${kataSandiAwal?.nama ?? 'pengguna'} (${kataSandiAwal?.email ?? ''}). Kata sandi hanya ditampilkan sekali dan tidak ditampilkan lagi setelah modal ditutup.`}
        aksi={
          <Button onClick={() => setKataSandiAwal(null)}>
            Saya sudah mencatat
          </Button>
        }
      >
        <div className="rounded-xl border border-line bg-app px-4 py-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">
            Kata sandi awal
          </p>
          <p
            id="kata-sandi-awal"
            className="mt-1 font-mono text-lg font-bold text-ink"
          >
            {DEFAULT_PASSWORD_AWAL}
          </p>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink-muted">
          {PESAN_KATA_SANDI_AWAL_SISTEM}
        </p>
      </Modal>
    </>
  )
}
