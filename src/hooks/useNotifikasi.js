import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  ringkasanNotifikasi,
  tandaiDibaca,
  tandaiSemuaDibaca,
} from '../services/notifikasiService'
import {
  EVENT_DATA_BERUBAH,
  KUNCI_PENYIMPANAN_CONTOH,
  muatUlangDataContoh,
} from '../services/penyimpananContoh'

export default function useNotifikasi() {
  const { pengguna } = useAuth()
  const [data, setData] = useState({ belumDibaca: 0, terbaru: [] })
  const [memuat, setMemuat] = useState(false)

  const muat = useCallback(async () => {
    if (!pengguna) {
      setData({ belumDibaca: 0, terbaru: [] })
      return
    }
    setMemuat(true)
    try {
      muatUlangDataContoh()
      const hasil = await ringkasanNotifikasi({ pengguna })
      setData(hasil)
    } catch {
      // Abaikan galat pemuatan notifikasi agar UI tetap stabil.
    } finally {
      setMemuat(false)
    }
  }, [pengguna])

  useEffect(() => {
    muat()
    const interval = setInterval(muat, 30000)

    const tanganiStorage = (event) => {
      if (event.key === KUNCI_PENYIMPANAN_CONTOH || event.key === null) {
        muatUlangDataContoh()
        muat()
      }
    }
    const tanganiDataBerubah = () => {
      muatUlangDataContoh()
      muat()
    }
    const tanganiFokus = () => {
      muatUlangDataContoh()
      muat()
    }
    const tanganiVisibilitas = () => {
      if (document.visibilityState === 'visible') {
        muatUlangDataContoh()
        muat()
      }
    }

    window.addEventListener('storage', tanganiStorage)
    window.addEventListener(EVENT_DATA_BERUBAH, tanganiDataBerubah)
    window.addEventListener('focus', tanganiFokus)
    document.addEventListener('visibilitychange', tanganiVisibilitas)

    return () => {
      clearInterval(interval)
      window.removeEventListener('storage', tanganiStorage)
      window.removeEventListener(EVENT_DATA_BERUBAH, tanganiDataBerubah)
      window.removeEventListener('focus', tanganiFokus)
      document.removeEventListener('visibilitychange', tanganiVisibilitas)
    }
  }, [muat])

  const tandaiSatu = useCallback(
    async (id) => {
      if (!pengguna) return
      await tandaiDibaca(id, { pengguna })
      await muat()
    },
    [pengguna, muat],
  )

  const tandaiSemua = useCallback(async () => {
    if (!pengguna) return
    await tandaiSemuaDibaca({ pengguna })
    await muat()
  }, [pengguna, muat])

  return { ...data, memuat, muat, tandaiSatu, tandaiSemua }
}