import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import AppShell from './components/layout/AppShell'
import Masuk from './pages/Masuk'
import AksesDitolak from './pages/AksesDitolak'
import { PERAN } from './constants/peran'
import { RUTE_TAMBAHAN, daftarRute } from './routes/routes'
import { BatasiPeran, PerluMasuk } from './routes/PenjagaRute'

function HalamanTidakDitemukan() {
  const { pengguna } = useAuth()
  return (
    <div className="grid min-h-screen place-items-center bg-app px-6 text-center">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">404</p>
        <h1 className="mt-3 text-2xl font-bold text-ink">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Alamat yang Anda buka tidak tersedia di MITRA HUB.
        </p>
        <Link
          to={
            pengguna
              ? PERAN[pengguna.peran].dashboardPath
              : '/masuk'
          }
          className="mt-6 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          {pengguna ? 'Kembali ke dashboard' : 'Masuk ke MITRA HUB'}
        </Link>
      </div>
    </div>
  )
}

// Alamat akar: arahkan ke dashboard sesuai sesi, atau ke halaman masuk.
function HalamanAwal() {
  const { pengguna } = useAuth()
  return (
    <Navigate
      to={pengguna ? PERAN[pengguna.peran].dashboardPath : '/masuk'}
      replace
    />
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HalamanAwal />} />
            <Route path="/masuk" element={<Masuk />} />
            <Route path="/akses-ditolak" element={<AksesDitolak />} />
            <Route
              element={
                <PerluMasuk>
                  <AppShell />
                </PerluMasuk>
              }
            >
              {[...daftarRute, ...RUTE_TAMBAHAN].map((rute) => (
                <Route
                  key={rute.kunci}
                  path={rute.path}
                  element={
                    <BatasiPeran peran={rute.peran} tolakKe={rute.tolakKe}>
                      {rute.elemen}
                    </BatasiPeran>
                  }
                />
              ))}
            </Route>
            <Route path="*" element={<HalamanTidakDitemukan />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
