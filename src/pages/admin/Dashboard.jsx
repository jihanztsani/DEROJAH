
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, RefreshCw } from 'lucide-react'
import { supabase } from '../../lib/supabase'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

const statusLabels = {
  pending: 'Menunggu',
  confirmed: 'Dikonfirmasi',
  ongoing: 'Berlangsung',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
}

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700',
  confirmed: 'bg-blue-50 text-blue-700',
  ongoing: 'bg-indigo-50 text-indigo-700',
  completed: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
}

function getLocalDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function Dashboard() {
  const [stats, setStats] = useState({
    bookingsToday: 0,
    bookingsWeek: 0,
    revenueToday: 0,
    revenueWeek: 0,
    bikes: 0,
    customers: 0,
    transfer: 0,
    cash: 0,
  })

  const [recentBookings, setRecentBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const fetchDashboard = async () => {
    setLoading(true)
    setError('')

    try {
      const today = new Date()
      const todayKey = getLocalDate(today)

      const monday = new Date(today)
      const day = monday.getDay()
      monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1))
      monday.setHours(0, 0, 0, 0)

      const startWeek = getLocalDate(monday)

      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)
      const tomorrowKey = getLocalDate(tomorrow)

      const [bookingsTodayResult, bookingsWeekResult, bikesResult, customersResult, paymentsResult, recentResult] =
        await Promise.all([
          supabase
            .from('bookings')
            .select('id', { count: 'exact', head: true })
            .gte('created_at', `${todayKey}T00:00:00`)
            .lt('created_at', `${tomorrowKey}T00:00:00`),

          supabase
            .from('bookings')
            .select('id', { count: 'exact', head: true })
            .gte('created_at', `${startWeek}T00:00:00`)
            .lt('created_at', `${tomorrowKey}T00:00:00`),

          supabase
            .from('bikes')
            .select('id', { count: 'exact', head: true })
            .eq('is_active', true),

          supabase
            .from('customers')
            .select('id', { count: 'exact', head: true }),

          supabase
            .from('payments')
            .select('amount, method, created_at')
            .eq('status', 'verified')
            .gte('created_at', `${startWeek}T00:00:00`)
            .lt('created_at', `${tomorrowKey}T00:00:00`),

          supabase
            .from('bookings')
            .select(`
              id,
              booking_code,
              rental_date,
              status,
              customers(full_name),
              booking_items(
                quantity,
                bikes(name)
              )
            `)
            .order('created_at', { ascending: false })
            .limit(5),
        ])

      const results = [
        bookingsTodayResult,
        bookingsWeekResult,
        bikesResult,
        customersResult,
        paymentsResult,
        recentResult,
      ]

      const failed = results.find((result) => result.error)
      if (failed) throw failed.error

      const payments = paymentsResult.data || []

      const revenueToday = payments
        .filter((payment) => payment.created_at?.slice(0, 10) === todayKey)
        .reduce((total, payment) => total + Number(payment.amount || 0), 0)

      const revenueWeek = payments.reduce(
        (total, payment) => total + Number(payment.amount || 0),
        0
      )

      const transfer = payments
        .filter((payment) => payment.method === 'transfer')
        .reduce((total, payment) => total + Number(payment.amount || 0), 0)

      const cash = payments
        .filter((payment) => payment.method === 'cash')
        .reduce((total, payment) => total + Number(payment.amount || 0), 0)

      setStats({
        bookingsToday: bookingsTodayResult.count ?? 0,
        bookingsWeek: bookingsWeekResult.count ?? 0,
        revenueToday,
        revenueWeek,
        bikes: bikesResult.count ?? 0,
        customers: customersResult.count ?? 0,
        transfer,
        cash,
      })

      setRecentBookings(recentResult.data || [])
    } catch (err) {
      console.error('DETAIL ERROR DASHBOARD:', err)
      setError(err.message || 'Gagal mengambil data dashboard.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm text-gray-500">
        Memuat data dashboard...
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-white p-5">
        <p className="text-sm text-red-600">{error}</p>
        <button
          onClick={fetchDashboard}
          className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-gray-700"
        >
          <RefreshCw size={15} />
          Coba lagi
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
            Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#111111]">
            Ringkasan Aktivitas
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Pantau aktivitas penyewaan DEROJAH.
          </p>
        </div>

        <p className="text-sm capitalize text-gray-500">
          {currentDate}
        </p>
      </div>

      {/* Ringkasan utama */}
      <section className="grid grid-cols-1 gap-5 border-y border-gray-200 py-5 sm:grid-cols-3">
        <div>
          <p className="text-sm text-gray-500">Penyewaan Hari Ini</p>
          <p className="mt-2 text-3xl font-semibold text-[#111111]">
            {stats.bookingsToday}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            {stats.bookingsWeek} penyewaan minggu ini
          </p>
        </div>

        <div className="border-gray-200 sm:border-l sm:pl-6">
          <p className="text-sm text-gray-500">Pendapatan Hari Ini</p>
          <p className="mt-2 text-2xl font-semibold text-[#111111]">
            {formatRupiah(stats.revenueToday)}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Pembayaran yang telah diverifikasi
          </p>
        </div>

        <div className="border-gray-200 sm:border-l sm:pl-6">
          <p className="text-sm text-gray-500">Pendapatan Minggu Ini</p>
          <p className="mt-2 text-2xl font-semibold text-[#111111]">
            {formatRupiah(stats.revenueWeek)}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Total pembayaran terverifikasi
          </p>
        </div>
      </section>

      {/* Rincian pembayaran */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#111111]">
            Rincian Pembayaran Minggu Ini
          </h2>
          <span className="text-xs text-gray-400">Berdasarkan metode</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <div>
              <p className="text-sm font-medium text-gray-700">Transfer</p>
              <p className="mt-1 text-xs text-gray-400">Pembayaran non-tunai</p>
            </div>
            <p className="text-base font-semibold text-[#111111]">
              {formatRupiah(stats.transfer)}
            </p>
          </div>

          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <div>
              <p className="text-sm font-medium text-gray-700">Tunai</p>
              <p className="mt-1 text-xs text-gray-400">Pembayaran langsung</p>
            </div>
            <p className="text-base font-semibold text-[#111111]">
              {formatRupiah(stats.cash)}
            </p>
          </div>
        </div>
      </section>

      {/* Informasi katalog */}
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-gray-200 py-4">
        <div>
          <span className="text-sm text-gray-500">Sepeda aktif</span>
          <span className="ml-2 font-semibold text-[#111111]">{stats.bikes}</span>
        </div>
        <div>
          <span className="text-sm text-gray-500">Total pelanggan</span>
          <span className="ml-2 font-semibold text-[#111111]">{stats.customers}</span>
        </div>
        <Link
          to="/admin/bikes"
          className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-[#111111] hover:underline"
        >
          Kelola Sepeda <ArrowUpRight size={15} />
        </Link>
      </div>

      {/* Pesanan terbaru */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#111111]">
              Pesanan Terbaru
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Lima pesanan terakhir yang masuk
            </p>
          </div>

          <Link
            to="/admin/bookings"
            className="text-sm font-medium text-[#111111] hover:underline"
          >
            Lihat Semua
          </Link>
        </div>

        <div className="overflow-x-auto border-y border-gray-200">
          <table className="w-full min-w-[620px] text-left">
            <thead className="border-b border-gray-200 text-xs text-gray-500">
              <tr>
                <th className="px-3 py-3 font-medium">Kode Pesanan</th>
                <th className="px-3 py-3 font-medium">Pelanggan</th>
                <th className="px-3 py-3 font-medium">Sepeda</th>
                <th className="px-3 py-3 font-medium">Tanggal Sewa</th>
                <th className="px-3 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 text-sm">
              {recentBookings.length > 0 ? (
                recentBookings.map((booking) => {
                  const bikeNames = (booking.booking_items || [])
                    .map((item) => item.bikes?.name)
                    .filter(Boolean)

                  return (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-3 py-4 text-xs font-medium text-gray-700">
                        {booking.booking_code}
                      </td>
                      <td className="px-3 py-4 text-gray-700">
                        {booking.customers?.full_name || '-'}
                      </td>
                      <td className="px-3 py-4 text-gray-600">
                        {[...new Set(bikeNames)].join(', ') || '-'}
                      </td>
                      <td className="px-3 py-4 text-gray-600">
                        {booking.rental_date
                          ? formatDate(booking.rental_date)
                          : '-'}
                      </td>
                      <td className="px-3 py-4">
                        <span
                          className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${
                            statusStyles[booking.status] ||
                            'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {statusLabels[booking.status] || booking.status}
                        </span>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="5" className="px-3 py-10 text-center text-sm text-gray-400">
                    Belum ada pesanan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Dashboard
