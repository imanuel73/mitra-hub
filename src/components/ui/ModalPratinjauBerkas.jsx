import Modal from './Modal'
import { ukuranBerkas } from './UnggahBerkas'
import { labelFormatBerkas } from '../../services/berkasService'

// Modal pratinjau PDF memakai pemutar bawaan peramban (iframe).
// Berkas lain (DOCX, XLSX, PPTX) tidak dipratinjau; hanya dapat diunduh.
export default function ModalPratinjauBerkas({ terbuka, onTutup, berkas }) {
  const keterangan = berkas
    ? `${labelFormatBerkas(berkas)} · ${ukuranBerkas(berkas.ukuran)}${
        berkas.contoh ? ' · berkas contoh' : ''
      }`
    : undefined

  return (
    <Modal
      terbuka={terbuka}
      onTutup={onTutup}
      judul={berkas?.nama ? `Pratinjau ${berkas.nama}` : 'Pratinjau berkas'}
      keterangan={keterangan}
      lebar="max-w-4xl"
    >
      {berkas?.url ? (
        <div className="overflow-hidden rounded-xl border border-line bg-app">
          <iframe
            src={berkas.url}
            title={`Pratinjau ${berkas.nama}`}
            className="h-[70vh] w-full"
          />
        </div>
      ) : (
        <div
          role="status"
          aria-busy="true"
          className="rounded-xl border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat pratinjau…
        </div>
      )}
    </Modal>
  )
}
