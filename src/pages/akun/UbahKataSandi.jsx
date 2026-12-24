import { useState } from 'react'
import PageHeader from '../../components/layout/PageHeader'
import FormKataSandi from '../../components/akun/FormKataSandi'
import Notifikasi from '../../components/ui/Notifikasi'

export default function UbahKataSandi() {
  const [notifikasi, setNotifikasi] = useState(null)

  return (
    <>
      <PageHeader
        label="Akun"
        judul="Ubah kata sandi"
        keterangan="Ganti kata sandi akun Anda. Kata sandi baru minimal 8 karakter, memuat huruf dan angka, serta tidak sama dengan kata sandi lama atau kata sandi awal."
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      <div className="max-w-xl rounded-card border border-line bg-surface p-6 shadow-sm">
        <FormKataSandi
          onBerhasil={() =>
            setNotifikasi({ jenis: 'sukses', teks: 'Kata sandi berhasil diubah.' })
          }
        />
      </div>
    </>
  )
}
