import StatusBadge from './StatusBadge'
import { STATUS_VERIFIKASI } from '../../constants/statusDokumen'

// Badge khusus status verifikasi (DESAIN bagian 2).
export default function VerifikasiBadge({ status, className = '' }) {
  if (!STATUS_VERIFIKASI.includes(status)) return null
  return <StatusBadge status={status} className={className} />
}
