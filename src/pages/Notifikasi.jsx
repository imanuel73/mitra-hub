import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import Button from '../components/ui/Button'
import Paginasi from '../components/ui/Paginasi'
import PesanKosong from '../components/ui/PesanKosong'
import useMuatData from '../hooks/useMuatData'
import { useAuth } from '../context/AuthContext'
import {
  daftarNotifikasi,
  tandaiDibaca,
  tandaiSemuaDibaca,
} from '../services/notifikasiService'
import { formatWaktuRelatif } from '../utils/tanggal'

const PER_HALAMAN = 10

export default function Notifikasi() {
  const { pengguna } = useAuth()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('semua')
  const [halaman, setHalaman] = useState(1)
  const [versi, setVersi] = useState(0)

  const { data, memuat, galat } = useMuatData(
    () =>
      daftarNotifikasi({
        pengguna,
        filter,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
    [pengguna, filter, halaman, versi],
  )

  const daftar = data?.data ?? []
  const totalHalaman = data?.totalHalaman ?? 1

  const buka = async (item) => {
    if (!item.sudah_dibaca) {
      await tandaiDibaca(item.id, { pengguna })
    }
    if (item.tautan) navigate(item.tautan)
  }

  const tandaiSemua = async () => {
    await tandaiSemuaDibaca({ pengguna })
    setVersi((v) => v + 1)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        judul="Notifikasi"
        keterangan="Pemberitahuan terkait dokumen dan usulan Anda."
        aksi={
          <Button variant="secondary" onClick={tandaiSemua}>
            <CheckCheck className="size-4" aria-hidden="true" />
            Tandai semua dibaca
          </Button>
        }
      />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setFilter('semua')
            setHalaman(1)
          }}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            filter === 'semua'
              ? 'bg-accent text-white'
              : 'bg-surface text-ink-muted ring-1 ring-line'
          }`}
        >
          Semua
        </button>
        <button
          type="button"
          onClick={() => {
            setFilter('belum_dibaca')
            setHalaman(1)
          }}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            filter === 'belum_dibaca'
              ? 'bg-accent text-white'
              : 'bg-surface text-ink-muted ring-1 ring-line'
          }`}
        >
          Belum dibaca
        </button>
      </div>

      {memuat ? (
        <p className="text-sm text-ink-muted">Memuat notifikasi...</p>
      ) : galat ? (
        <p className="text-sm text-red-600">{String(galat?.message ?? galat)}</p>
      ) : daftar.length === 0 ? (
        <PesanKosong
          ikon={Bell}
          judul="Belum ada notifikasi"
          keterangan="Notifikasi akan muncul saat ada kejadian terkait Anda."
        />
      ) : (
        <div className="space-y-3">
          {daftar.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => buka(item)}
              className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                item.sudah_dibaca
                  ? 'border-line bg-surface'
                  : 'border-accent/40 bg-accent/5'
              }`}
            >
              <span
                className={`mt-1.5 size-2.5 shrink-0 rounded-full ${
                  item.sudah_dibaca ? 'bg-transparent' : 'bg-accent'
                }`}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-ink">
                  {item.judul}
                </span>
                <span className="mt-1 block text-sm text-ink-muted">
                  {item.pesan}
                </span>
                <span className="mt-2 block text-xs text-ink-muted/70">
                  {formatWaktuRelatif(item.dibuat_pada)}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {totalHalaman > 1 && (
        <Paginasi
          halaman={halaman}
          totalHalaman={totalHalaman}
          onChange={setHalaman}
        />
      )}
    </div>
  )
}