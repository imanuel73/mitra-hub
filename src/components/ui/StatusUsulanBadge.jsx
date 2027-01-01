import { STATUS_USULAN } from '../../constants/statusUsulan'

export default function StatusUsulanBadge({ status, className = '' }) {
  const data = STATUS_USULAN[status]
  if (!data) return null

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${data.kelas} ${className}`}
    >
      <span className={`size-1.5 rounded-full ${data.titik}`} aria-hidden="true" />
      {data.label}
    </span>
  )
}
