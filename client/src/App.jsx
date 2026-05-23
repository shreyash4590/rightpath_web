import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar    from './components/Navbar'
import HomePage  from './pages/HomePage'
import MapPage   from './pages/MapPage'
import ReportPage from './pages/ReportPage'
import AlertsPage from './pages/AlertsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main>
        <Routes>
          <Route path="/"       element={<HomePage />} />
          <Route path="/map"    element={<MapPage />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          {/* Catch-all → home */}
          <Route path="*"       element={<HomePage />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
