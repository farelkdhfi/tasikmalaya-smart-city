import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Shell from './components/Shell'
import Home from './pages/Home'

const City = lazy(() => import('./pages/City'))
const Mobility = lazy(() => import('./pages/Mobility'))
const Health = lazy(() => import('./pages/Health'))
const Agenda = lazy(() => import('./pages/Agenda'))
const Waste = lazy(() => import('./pages/Waste'))
const Emergency = lazy(() => import('./pages/Emergency'))
const Traffic = lazy(() => import('./pages/Traffic'))
const Police = lazy(() => import('./pages/Police'))
const Fire = lazy(() => import('./pages/Fire'))
const Disaster = lazy(() => import('./pages/Disaster'))
const ChildSafety = lazy(() => import('./pages/ChildSafety'))
const Academy = lazy(() => import('./pages/Academy'))
const Cyber = lazy(() => import('./pages/Cyber'))
const Carbon = lazy(() => import('./pages/Carbon'))
const ChildGrowth = lazy(() => import('./pages/ChildGrowth'))
const Reports = lazy(() => import('./pages/Reports'))
const Assistant = lazy(() => import('./pages/Assistant'))
const MyData = lazy(() => import('./pages/MyData'))
const NotFound = lazy(() => import('./pages/NotFound'))

// Alamat halaman lama dipertahankan supaya tautan yang sudah beredar tetap jalan.
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<Home />} />
          <Route path="/Information" element={<City />} />
          <Route path="/Transport" element={<Mobility />} />
          <Route path="/Health" element={<Health />} />
          <Route path="/Calendar" element={<Agenda />} />
          <Route path="/recycling" element={<Waste />} />
          <Route path="/Emergency" element={<Emergency />} />
          <Route path="/traffic" element={<Traffic />} />
          <Route path="/police-call-center" element={<Police />} />
          <Route path="/fireman-call-center" element={<Fire />} />
          <Route path="/regional-disaster" element={<Disaster />} />
          <Route path="/child-protection" element={<ChildSafety />} />
          <Route path="/education-center" element={<Academy />} />
          <Route path="/digital-footprints" element={<Cyber />} />
          <Route path="/green" element={<Carbon />} />
          <Route path="/smart-child" element={<ChildGrowth />} />
          <Route path="/laporan" element={<Reports />} />
          <Route path="/virtual-assistant" element={<Assistant />} />
          <Route path="/data" element={<MyData />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
