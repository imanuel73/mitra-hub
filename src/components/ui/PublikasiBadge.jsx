import StatusBadge from './StatusBadge'
import { STATUS_PUBLIKASI } from '../../constants/statusDokumen'

// Badge khusus status publikasi (DESAIN bagian 2).
export default function PublikasiBadge({ status, className = '' }) {
  if (!STATUS_PUBLIKASI.includes(status)) return null
  return <StatusBadge status={status} className={className} />
}
