
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bike,
  ClipboardList,
  Users,
  Wallet,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)

const formatDate = (date) =>
  new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

const statusLabels = {
  pending: 'Menunggu',
  confirmed: 'Dikonfirmasi',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
}

const statusStyles = {
  pending: 'bg-yellow-50 text-yellow-700',
  confirmed: 'bg-blue-50 text-blue-700',
  completed: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
}

function Dashboard() {
  const [stats, setStats] = useState({
    bookings: 0,
    bikes: 0,
    customers: 0,
    revenue: 0,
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

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true)
      setError('')

      try {
        const [
          bookingsResult,
          bikesResult,
          customersResult,
          paymentsResult,
          recentResult,
        ] = await Promise.all([
          supabase
            .from('bookings')
            .select('id', { count: 'exact', head: true }),

          // Menghitung seluruh sepeda dalam katalog
          supabase
            .from('bikes')
            .select('id', { count: 'exact', head: true }),

          supabase
  .from('bikes')
  .select('id', { count: 'exact', head: true })
  .eq('is_active', true),

          supabase
            .from('payments')
            .select('amount')
            .eq('status', 'verified'),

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
            .order('rental_date', { ascending: false })
            .limit(5),
        ])

        const results = [
          bookingsResult,
          bikesResult,
          customersResult,
          paymentsResult,
          recentResult,
        ]

        const failed = results.find((result) => result.error)
        if (failed) throw failed.error

        const revenue = (paymentsResult.data || []).reduce(
          (total, payment) => total + Number(payment.amount || 0),
          0
        )

        setStats({
          bookings: bookingsResult.count ?? 0,
          bikes: bikesResult.count ?? 0,
          customers: customersResult.count ?? 0,
          revenue,
        })

        setRecentBookings(recentResult.data || [])
      } catch (err) {
        console.error('DETAIL ERROR DASHBOARD:', err)
        setError(err.message || 'Gagal mengambil data dashboard.')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  const statistics = [
    {
      title: 'Total Penyewaan',
      value: stats.bookings,
      icon: ClipboardList,
    },
    {
      title: 'Total Sepeda',
      value: stats.bikes,
      icon: Bike,
    },
    {
      title: 'Total Pelanggan',
      value: stats.customers,
      icon: Users,
    },
    {
      title: 'Total Pembayaran Terverifikasi',
      value: formatRupiah(stats.revenue),
      icon: Wallet,
    },
  ]

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm text-gray-500">
        Memuat data dashboard...
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <p className="text-sm text-red-600">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-3 text-sm font-medium underline"
        >
          Coba lagi
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold tracking-wide text-gray-500">
            RINGKASAN
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#111111]">
            Selamat Datang, Admin.
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Ringkasan aktivitas penyewaan DEROJAH.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm capitalize text-gray-500">
          {currentDate}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{item.title}</p>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
                  <Icon size={20} />
                </div>
              </div>

              <h3 className="mt-5 break-words text-2xl font-bold text-[#111111]">
                {item.value}
              </h3>
            </div>
          )
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 p-5">
            <div>
              <h2 className="font-bold text-[#111111]">
                Penyewaan Terbaru
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Lima data pemesanan terbaru
              </p>
            </div>

            <Link
              to="/admin/bookings"
              className="text-xs font-semibold hover:underline"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-gray-50 text-[11px] uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3">Kode</th>
                  <th className="px-5 py-3">Pelanggan</th>
                  <th className="px-5 py-3">Sepeda</th>
                  <th className="px-5 py-3">Tanggal</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 text-sm">
                {recentBookings.length > 0 ? (
                  recentBookings.map((booking) => {
                    const bikeNames = (booking.booking_items || [])
                      .map((item) => item.bikes?.name)
                      .filter(Boolean)

                    return (
                      <tr key={booking.id}>
                        <td className="px-5 py-4 text-xs text-gray-500">
                          {booking.booking_code}
                        </td>
                        <td className="px-5 py-4 font-medium">
                          {booking.customers?.full_name || '-'}
                        </td>
                        <td className="px-5 py-4 text-gray-600">
                          {bikeNames.length
                            ? [...new Set(bikeNames)].join(', ')
                            : '-'}
                        </td>
                        <td className="px-5 py-4 text-gray-600">
                          {booking.rental_date
                            ? formatDate(booking.rental_date)
                            : '-'}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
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
                    <td
                      colSpan="5"
                      className="px-5 py-10 text-center text-sm text-gray-400"
                    >
                      Belum ada data penyewaan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl bg-[#111111] p-6 text-white">
          <p className="text-xs font-semibold tracking-widest text-white/50">
            KATALOG SEPEDA
          </p>

          <h2 className="mt-3 text-2xl font-bold">
            Total Sepeda
          </h2>

          <p className="mt-2 text-sm text-white/50">
            Jumlah jenis sepeda yang terdaftar dalam database katalog.
          </p>

          <div className="mt-8">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                <Bike size={25} />
              </div>
              <div>
                <p className="text-sm text-white/50">
                  Terdaftar di katalog
                </p>
                <p className="text-3xl font-bold">
                  {stats.bikes}
                </p>
              </div>
            </div>

            <Link
              to="/admin/bikes"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
            >
              Kelola Katalog
              <span>→</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
