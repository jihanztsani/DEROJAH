
import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Customer Pages
import Home from './pages/public/Home'
import Bikes from './pages/public/Bikes'
import BikeDetail from './pages/public/BikeDetail'
import Booking from './pages/public/Booking'
import Payment from './pages/public/Payment'
import TrackBooking from './pages/public/TrackBooking'

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin'
import ForgotPassword from './pages/admin/ForgotPassword'
import AdminResetPassword from './pages/admin/AdminResetPassword'

import AdminLayout from './components/layout/AdminLayout'
import Dashboard from './pages/admin/Dashboard'
import BikeManagement from './pages/admin/BikeManagement'
import Bookings from './pages/admin/Bookings'
import BikeRevenue from './pages/admin/BikeRevenue'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* CUSTOMER WEBSITE */}
        <Route path="/" element={<Home />} />
        <Route path="/bikes" element={<Bikes />} />
        <Route path="/bikes/:slug" element={<BikeDetail />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/track-booking" element={<TrackBooking />} />

        {/* ADMIN AUTHENTICATION */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/forgot-password" element={<ForgotPassword />} />
        <Route path="/admin/reset-password" element={<AdminResetPassword />} />

        {/* ADMIN DASHBOARD */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="bikes" element={<BikeManagement />} />
          <Route path="bike-revenue" element={<BikeRevenue />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
