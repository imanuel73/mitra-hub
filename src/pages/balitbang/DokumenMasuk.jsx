import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, Download, Eye, Inbox, UserPlus } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Modal from '../../components/ui/Modal'
import Paginasi from '../../components/ui/Paginasi'
import PesanKosong from '../../components/ui/PesanKosong'
import PilihFilter from '../../components/ui/PilihFilter'
import TabelData from '../../components/ui/TabelData'
import VerifikasiBadge from '../../components/ui/VerifikasiBadge'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { SEKTOR, ambilSektor } from '../../constants/sektor'
import { JENIS_DOKUMEN, ambilJenisDokumen } from '../../constants/jenisDokumen'
import { STATUS_MASUK, daftarDokumenMasuk, daftarTahunDokumen } from '../../services/dokumenService'
import { daftarOpd } from '../../services/opdService'
import { daftarPengguna } from '../../services/penggunaService'
import { tugaskanVerifikator } from '../../services/verifikasiService'
import { formatTanggal } from '../../utils/tanggal'
import { cekUnduhDokumen } from '../../utils/aksesDokumen'

const PER_HALAMAN = 8

const OPSI_STATUS = STATUS_MASUK.map((kunci) => ({
  kunci,
  label: kunci === 'menunggu_verifikasi' ? 'Menunggu Verifikasi' : 'Diajukan Kembali',
}))

export default function DokumenMasuk() {
  const navigate = useNavigate()
  const { pengguna } = useAuth()

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [opd, setOpd] = useState('')
  const [status, setStatus] = useState('')
  const [sektor, setSektor] = useState('')
  const [jenis, setJenis] = useState('')
  const [tahunFilter, setTahunFilter] = useState('')
  const [halaman, setHalaman] = useState(1)
  const [versi, setVersi] = useState(0)
  const [notifikasi, setNotifikasi] = useState('')

  const [akanTugaskan, setAkanTugaskan] = useState(null)
  const [pilihanVerifikator, setPilihanVerifikator] = useState('')
  const [sedangTugaskan, setSedangTugaskan] = useState(false)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data, memuat, galat } = useMuatData(async () => {
    const [daftar, daftarTahun, daftarOpdSemua, daftarVerifikator] = await Promise.all([
      daftarDokumenMasuk({
        cari: cariAktif,
        opd,
        status,
        sektor,
        jenis,
        tahun: tahunFilter,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
      daftarTahunDokumen(),
      daftarOpd({ aktif: true }),
      daftarPengguna({ peran: 'verifikator', aktif: true }),
    ])
    return { daftar, daftarTahun, daftarOpdSemua, daftarVerifikator }
  }, [cariAktif, opd, status, sektor, jenis, tahunFilter, halaman, versi])

  const daftar = data?.daftar
  const adaFilter = Boolean(cariAktif || opd || status || sektor || jenis || tahunFilter)

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setOpd('')
    setStatus('')
    setSektor('')
    setJenis('')
    setTahunFilter('')
    setHalaman(1)
  }

  const unduh = (baris) => {
    const { boleh, alasan } = cekUnduhDokumen(baris)
    setNotifikasi(
      boleh
        ? 'Hak unduh tersedia untuk dokumen ini. Berkas contoh belum tersedia di tahap prototipe.'
        : alasan,
    )
  }

  const bukaTugaskan = (baris) => {
    setPilihanVerifikator(baris.verifikator ?? '')
    setAkanTugaskan(baris)
  }

  const simpanTugaskan = async () => {
    if (!akanTugaskan) return
    if (!pilihanVerifikator) {
      setNotifikasi('Verifikator wajib dipilih.')
      return
    }
    setSedangTugaskan(true)
    try {
      await tugaskanVerifikator(akanTugaskan.id, pilihanVerifikator, {
        aktor: pengguna?.nama ?? 'Admin Balitbang',
      })
      setNotifikasi(
        `Dokumen "${akanTugaskan.judul}" ditugaskan kepada ${pilihanVerifikator}.`,
      )
      setAkanTugaskan(null)
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi(kesalahan.message)
      setAkanTugaskan(null)
    } finally {
      setSedangTugaskan(false)
    }
  }

  const kolom = [
    {
      kunci: 'judul',
      label: 'Judul kajian',
      render: (baris) => (
        <div className="max-w-xs min-w-0">
          <p className="font-semibold text-ink">{baris.judul}</p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {baris.kode} · {baris.jenis ? ambilJenisDokumen(baris.jenis)?.nama : '—'}
          </p>
        </div>
      ),
    },
    {
      kunci: 'opd',
      label: 'OPD',
      nilai: (baris) => baris.opdNama,
      render: (baris) => (
        <span className="block max-w-44 text-xs leading-snug">{baris.opdNama}</span>
      ),
    },
    {
      kunci: 'tahun',
      label: 'Tahun',
      render: (baris) => baris.tahun,
    },
    {
      kunci: 'sektor',
      label: 'Sektor',
      nilai: (baris) => ambilSektor(baris.sektor)?.nama ?? '',
      render: (baris) => ambilSektor(baris.sektor)?.nama ?? '—',
    },
    {
      kunci: 'tanggalUnggah',
      label: 'Diajukan',
      nilai: (baris) => new Date(baris.tanggalDiajukan ?? baris.tanggalUnggah).getTime(),
      render: (baris) => formatTanggal(baris.tanggalDiajukan ?? baris.tanggalUnggah),
    },
    {
      kunci: 'statusVerifikasi',
      label: 'Status',
      nilai: (baris) => baris.statusVerifikasi,
      render: (baris) => <VerifikasiBadge status={baris.statusVerifikasi} />,
    },
    {
      kunci: 'verifikator',
      label: 'Verifikator',
      nilai: (baris) => baris.verifikator ?? '',
      render: (baris) =>
        baris.verifikator ?? <span className="text-xs text-ink-muted">Belum ditugaskan</span>,
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (baris) => {
        const { boleh, alasan } = cekUnduhDokumen(baris)
        return (
          <span className="inline-flex justify-end gap-1">
            <Button
              varian="halus"
              ukuran="kecil"
              Ikon={Eye}
              onClick={() => navigate(`/balitbang/dokumen/${baris.id}`)}
              aria-label={`Lihat detail ${baris.judul}`}
            >
              Detail
            </Button>
            <Button
              varian="kedua"
              ukuran="kecil"
              Ikon={Download}
              onClick={() => unduh(baris)}
              disabled={!boleh}
              title={boleh ? 'Periksa hak unduh' : alasan}
              aria-label={`Unduh ${baris.judul}`}
            >
              Unduh
            </Button>
            <Button
              varian="halus"
              ukuran="kecil"
              Ikon={UserPlus}
              onClick={() => bukaTugaskan(baris)}
              aria-label={`Tugaskan verifikator untuk ${baris.judul}`}
              title="Tugaskan verifikator"
            >
              Tugaskan
            </Button>
          </span>
        )
      },
    },
  ]

  return (
    <>
      <PageHeader
        label="Dokumen Masuk"
        judul="Dokumen masuk dari OPD"
        keterangan="Kiriman baru dan kiriman ulang yang menunggu pemeriksaan Balitbang. Dokumen di sini belum terverifikasi."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} dokumen` : 'Memuat…'}
          </span>
        }
      />

      {notifikasi && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-semibold text-amber-700 dark:text-amber-300"
        >
          <CheckCircle2 className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="flex-1">{notifikasi}</span>
          <button
            type="button"
            onClick={() => setNotifikasi('')}
            className="font-bold underline underline-offset-2"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(20rem,2fr)_repeat(5,minmax(0,1fr))] xl:items-end">
        <div>
          <label htmlFor="cari-dokumen-masuk" className="sr-only">
            Cari dokumen masuk
          </label>
          <KotakPencarian
            id="cari-dokumen-masuk"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari judul atau kata kunci…"
          />
        </div>
        <PilihFilter
          label="OPD"
          nilai={opd}
          onUbah={(nilaiBaru) => {
            setOpd(nilaiBaru)
            setHalaman(1)
          }}
          opsi={(data?.daftarOpdSemua ?? []).map((item) => ({
            nilai: item.kunci,
            label: item.nama,
          }))}
        />
        <PilihFilter
          label="Status"
          nilai={status}
          onUbah={(nilaiBaru) => {
            setStatus(nilaiBaru)
            setHalaman(1)
          }}
          opsi={OPSI_STATUS}
        />
        <PilihFilter
          label="Sektor"
          nilai={sektor}
          onUbah={(nilaiBaru) => {
            setSektor(nilaiBaru)
            setHalaman(1)
          }}
          opsi={SEKTOR.filter((sektor) => sektor.aktif !== false)}
        />
        <PilihFilter
          label="Jenis"
          nilai={jenis}
          onUbah={(nilaiBaru) => {
            setJenis(nilaiBaru)
            setHalaman(1)
          }}
          opsi={JENIS_DOKUMEN.filter((jenis) => jenis.aktif !== false)}
        />
        <PilihFilter
          label="Tahun"
          nilai={tahunFilter}
          onUbah={(nilaiBaru) => {
            setTahunFilter(nilaiBaru)
            setHalaman(1)
          }}
          opsi={(data?.daftarTahun ?? []).map((tahun) => ({
            nilai: String(tahun),
            label: String(tahun),
          }))}
        />
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Data dokumen masuk gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat dokumen masuk…
        </div>
      ) : daftar?.total === 0 && adaFilter ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Tidak ada dokumen yang cocok"
            keterangan="Ubah kata kunci atau hapus filter untuk melihat dokumen lain."
            aksi={
              <Button varian="kedua" onClick={hapusFilter}>
                Hapus filter
              </Button>
            }
          />
        </div>
      ) : daftar?.total === 0 ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            Ikon={Inbox}
            judul="Antrean masuk kosong"
            keterangan="Belum ada dokumen baru dari OPD yang menunggu pemeriksaan."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} dokumen masuk.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar?.data ?? []}
            tampilkanNomor
            mulaiNomor={(daftar.halaman - 1) * PER_HALAMAN}
            pesanKosong="Tidak ada dokumen yang cocok dengan pencarian atau filter."
          />
          <Paginasi
            halaman={daftar?.halaman ?? 1}
            totalHalaman={daftar?.totalHalaman ?? 1}
            onGanti={setHalaman}
          />
        </>
      )}

      <Modal
        terbuka={Boolean(akanTugaskan)}
        onTutup={() => setAkanTugaskan(null)}
        judul="Tugaskan verifikator"
        keterangan={
          akanTugaskan
            ? `"${akanTugaskan.judul}" akan muncul di daftar Tugas Saya verifikator yang dipilih.`
            : undefined
        }
        aksi={
          <>
            <Button
              varian="kedua"
              onClick={() => setAkanTugaskan(null)}
              disabled={sedangTugaskan}
            >
              Batal
            </Button>
            <Button
              Ikon={UserPlus}
              onClick={simpanTugaskan}
              disabled={sedangTugaskan || !pilihanVerifikator}
            >
              {sedangTugaskan ? 'Menyimpan…' : 'Simpan penugasan'}
            </Button>
          </>
        }
      >
        <div>
          <label
            htmlFor="tugaskan-verifikator"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Verifikator
          </label>
          <select
            id="tugaskan-verifikator"
            value={pilihanVerifikator}
            onChange={(event) => setPilihanVerifikator(event.target.value)}
            className="w-full cursor-pointer rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
          >
            <option value="">Pilih verifikator</option>
            {(data?.daftarVerifikator ?? []).map((item) => (
              <option key={item.email} value={item.nama}>
                {item.nama}
              </option>
            ))}
          </select>
          {akanTugaskan?.verifikator && (
            <p className="mt-2 text-xs text-ink-muted">
              Saat ini ditugaskan kepada {akanTugaskan.verifikator}.
            </p>
          )}
        </div>
      </Modal>
    </>
  )
}
