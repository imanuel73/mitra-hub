import Modal from './Modal'
import Button from './Button'

// Dialog konfirmasi bersama. Konten dan tombol aksi dikelola di luar agar
// tidak ada komponen yang didefinisikan di dalam komponen lain.
export default function ConfirmModal({
  terbuka,
  onTutup,
  judul,
  keterangan,
  labelKonfirmasi = 'Ya, lanjutkan',
  labelBatal = 'Batal',
  onKonfirmasi,
  varian = 'utama',
  sedangProses = false,
  children,
}) {
  return (
    <Modal
      terbuka={terbuka}
      onTutup={onTutup}
      judul={judul}
      keterangan={keterangan}
      aksi={
        <>
          <Button varian="kedua" onClick={onTutup} disabled={sedangProses}>
            {labelBatal}
          </Button>
          <Button varian={varian} onClick={onKonfirmasi} disabled={sedangProses}>
            {sedangProses ? 'Memproses…' : labelKonfirmasi}
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  )
}
