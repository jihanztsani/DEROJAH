
import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Customer Pages
import Home from './pages/public/Home'
import Bikes from './pages/public/Bikes'
import BikeDetail from './pages/public/BikeDetail'
import Booking from './pages/public/Booking'
import Payment from './pages/public/Payment'
import TrackBooking from './pages/public/TrackBooking'

// Admin Pages
import AdminLayout from './components/layout/AdminLayout'
import Dashboard from './pages/admin/Dashboard'
import BikeManagement from './pages/admin/BikeManagement'
import Bookings from './pages/admin/Bookings'

function App() {
  return (
    <>

      <BrowserRouter>
        <Routes>
          {/* CUSTOMER WEBSITE */}
          <Route path="/" element={<Home />} />
          <Route path="/bikes" element={<Bikes />} />
          <Route path="/bikes/:slug" element={<BikeDetail />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/track-booking" element={<TrackBooking />} />

          {/* ADMIN DASHBOARD */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="bikes" element={<BikeManagement />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
