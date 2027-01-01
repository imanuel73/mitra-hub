import { useEffect, useState } from 'react'

/**
 * Memuat data dari lapisan service dan menjaga status muat.
 * `muat` harus stabil; berikan `dependensi` agar pemuatan diulang saat filter berubah.
 */
export default function useMuatData(muat, dependensi = []) {
  const [hasil, setHasil] = useState({ data: null, memuat: true, galat: null })

  useEffect(() => {
    let aktif = true
    setHasil({ data: null, memuat: true, galat: null })

    Promise.resolve()
      .then(muat)
      .then((data) => {
        if (aktif) setHasil({ data, memuat: false, galat: null })
      })
      .catch((galat) => {
        if (aktif) setHasil({ data: null, memuat: false, galat })
      })

    return () => {
      aktif = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependensi)

  return hasil
}
