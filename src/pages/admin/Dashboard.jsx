
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CalendarDays,
  Bike,
  Users,
  Wallet,
  Banknote,
  Landmark,
  ClipboardList,
  CheckCircle2,
  Clock3,
  XCircle,
  TrendingUp,
  CreditCard,
  ChevronDown,
  ArrowUpRight,
  PackageCheck,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'

// =========================================================
// UTILITAS
// =========================================================

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const formatNumber = (value) =>
  new Intl.NumberFormat('id-ID').format(Number(value) || 0)

const getWIBDate = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  )

  return `${values.year}-${values.month}-${values.day}`
}

const addDays = (dateString, amount) => {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + amount))

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0'),
  ].join('-')
}

const getStartOfDayISO = (dateString) =>
  new Date(`${dateString}T00:00:00+07:00`).toISOString()

const getMondayDate = (dateString) => {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const weekday = date.getUTCDay()

  return addDays(dateString, -(weekday === 0 ? 6 : weekday - 1))
}

const formatDate = (date) => {
  if (!date) return '-'

  return new Date(`${date}T00:00:00+07:00`).toLocaleDateString(
    'id-ID',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    }
  )
}

const formatDateTime = (date) => {
  if (!date) return '-'

  return new Date(date).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  })
}

const fetchAllRows = async (baseQuery) => {
  const pageSize = 1000
  let from = 0
  let rows = []

  while (true) {
    const { data, error } = await baseQuery.range(
      from,
      from + pageSize - 1
    )

    if (error) throw error

    const currentRows = data || []
    rows = rows.concat(currentRows)

    if (currentRows.length < pageSize) break

    from += pageSize
  }

  return rows
}

const fetchByIdChunks = async (ids, queryBuilder) => {
  const chunkSize = 200
  let results = []

  for (let index = 0; index < ids.length; index += chunkSize) {
    const chunk = ids.slice(index, index + chunkSize)
    const rows = await fetchAllRows(queryBuilder(chunk))

    results = results.concat(rows)
  }

  return results
}

// =========================================================
// KONFIGURASI STATUS
// =========================================================

const statusConfig = [
  {
    key: 'pending',
    label: 'Menunggu',
    icon: Clock3,
    color: 'text-amber-700',
    bg: 'bg-amber-50',
  },
  {
    key: 'confirmed',
    label: 'Dikonfirmasi',
    icon: CheckCircle2,
    color: 'text-blue-700',
    bg: 'bg-blue-50',
  },
  {
    key: 'ongoing',
    label: 'Berlangsung',
    icon: Bike,
    color: 'text-indigo-700',
    bg: 'bg-indigo-50',
  },
  {
    key: 'completed',
    label: 'Selesai',
    icon: PackageCheck,
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
  },
  {
    key: 'cancelled',
    label: 'Dibatalkan',
    icon: XCircle,
    color: 'text-red-700',
    bg: 'bg-red-50',
  },
]

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700',
  confirmed: 'bg-blue-50 text-blue-700',
  ongoing: 'bg-indigo-50 text-indigo-700',
  completed: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-red-50 text-red-700',
}

const statusLabels = {
  pending: 'Menunggu',
  confirmed: 'Dikonfirmasi',
  ongoing: 'Berlangsung',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
}

// =========================================================
// KARTU STATISTIK
// =========================================================

function MiniStat({ title, value, icon: Icon, color, bg, link }) {
  const content = (
    <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-gray-500">
          {title}
        </span>

        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${bg}`}>
          <Icon size={16} className={color} />
        </span>
      </div>

      <p className="mt-2 text-xl font-bold tracking-tight text-[#111111]">
        {value}
      </p>
    </div>
  )

  return link ? <Link to={link}>{content}</Link> : content
}

// =========================================================
// DASHBOARD
// =========================================================

function Dashboard() {
  const [stats, setStats] = useState({
    totalBookings: 0,
    bookingsToday: 0,
    bookingsWeek: 0,

    revenueToday: 0,
    revenueWeek: 0,
    revenueMonth: 0,

    dpMonth: 0,
    remainingMonth: 0,
    transferMonth: 0,
    cashMonth: 0,

    activeBikes: 0,
    totalUnits: 0,
    availableUnits: 0,
    unavailableUnits: 0,
    customers: 0,

    statusCounts: {
      pending: 0,
      confirmed: 0,
      ongoing: 0,
      completed: 0,
      cancelled: 0,
    },
  })

  const [recentBookings, setRecentBookings] = useState([])
  const [recentPayments, setRecentPayments] = useState([])
  const [weeklyRevenue, setWeeklyRevenue] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  const today = getWIBDate()

  const currentDate = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date())

  // =======================================================
  // FETCH DATA
  // =======================================================

  const fetchDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const todayKey = getWIBDate()
      const tomorrowKey = addDays(todayKey, 1)
      const weekStartKey = getMondayDate(todayKey)
      const monthStartKey = `${todayKey.slice(0, 7)}-01`

      const todayStart = getStartOfDayISO(todayKey)
      const tomorrowStart = getStartOfDayISO(tomorrowKey)
      const weekStart = getStartOfDayISO(weekStartKey)
      const monthStart = getStartOfDayISO(monthStartKey)

      // Statistik pesanan.
      const bookingQueries = {
        total: supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true }),

        today: supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .gte('created_at', todayStart)
          .lt('created_at', tomorrowStart)
          .neq('status', 'cancelled'),

        week: supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .gte('created_at', weekStart)
          .lt('created_at', tomorrowStart)
          .neq('status', 'cancelled'),

        pending: supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending'),

        confirmed: supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'confirmed'),

        ongoing: supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'ongoing'),

        completed: supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'completed'),

        cancelled: supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'cancelled'),
      }

      const [
        bookingResults,
        bikesResult,
        customersResult,
        unitsResult,
        payments,
        recentResult,
      ] = await Promise.all([
        Promise.all(
          Object.entries(bookingQueries).map(
            async ([key, query]) => {
              const result = await query

              if (result.error) throw result.error

              return [key, result.count ?? 0]
            }
          )
        ),

        supabase
          .from('bikes')
          .select('id', { count: 'exact', head: true })
          .eq('is_active', true),

        supabase
          .from('customers')
          .select('id', { count: 'exact', head: true }),

        supabase
          .from('bike_units')
          .select('id, status'),

        fetchAllRows(
          supabase
            .from('payments')
            .select(`
              id,
              booking_id,
              payment_type,
              method,
              amount,
              verified_at
            `)
            .eq('status', 'verified')
            .not('verified_at', 'is', null)
            .gte('verified_at', monthStart)
            .lt('verified_at', tomorrowStart)
            .order('verified_at', { ascending: false })
        ),

        supabase
          .from('bookings')
          .select(`
            id,
            booking_code,
            created_at,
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

      if (bikesResult.error) throw bikesResult.error
      if (customersResult.error) throw customersResult.error
      if (unitsResult.error) throw unitsResult.error
      if (recentResult.error) throw recentResult.error

      const bookingCounts = Object.fromEntries(bookingResults)

      // Pastikan pembayaran tidak berasal dari pesanan batal.
      const bookingIds = [
        ...new Set(
          payments
            .map((payment) => payment.booking_id)
            .filter(Boolean)
        ),
      ]

      let paymentBookings = []

      if (bookingIds.length > 0) {
        paymentBookings = await fetchByIdChunks(
          bookingIds,
          (ids) =>
            supabase
              .from('bookings')
              .select('id, status')
              .in('id', ids)
        )
      }

      const statusMap = new Map(
        paymentBookings.map((booking) => [
          booking.id,
          booking.status,
        ])
      )

      const validPayments = payments.filter((payment) => {
        const status = statusMap.get(payment.booking_id)

        return status && status !== 'cancelled'
      })

      // Perhitungan pembayaran.
      const sum = (items) =>
        items.reduce(
          (total, item) => total + (Number(item.amount) || 0),
          0
        )

      const getWIBDateFromTimestamp = (timestamp) =>
        new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Jakarta',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).format(new Date(timestamp))

      const todayPayments = validPayments.filter(
        (payment) =>
          getWIBDateFromTimestamp(payment.verified_at) === todayKey
      )

      const weekPayments = validPayments.filter(
        (payment) =>
          new Date(payment.verified_at).getTime() >=
          new Date(weekStart).getTime()
      )

      const revenueToday = sum(todayPayments)
      const revenueWeek = sum(weekPayments)
      const revenueMonth = sum(validPayments)

      const dpMonth = sum(
        validPayments.filter(
          (payment) => payment.payment_type === 'dp'
        )
      )

      const remainingMonth = sum(
        validPayments.filter(
          (payment) => payment.payment_type === 'remaining'
        )
      )

      const transferMonth = sum(
        validPayments.filter(
          (payment) => payment.method === 'transfer'
        )
      )

      const cashMonth = sum(
        validPayments.filter(
          (payment) => payment.method === 'cash'
        )
      )

      // Ketersediaan unit.
      const units = unitsResult.data || []

      const availableUnits = units.filter(
        (unit) => unit.status === 'available'
      ).length

      // Grafik 7 hari.
      const chart = Array.from({ length: 7 }, (_, index) => {
        const date = addDays(todayKey, index - 6)

        return {
          date,
          label: new Date(
            `${date}T00:00:00+07:00`
          ).toLocaleDateString('id-ID', {
            weekday: 'short',
            timeZone: 'Asia/Jakarta',
          }),
          amount: 0,
        }
      })

      const chartMap = new Map(
        chart.map((item) => [item.date, item])
      )

      validPayments.forEach((payment) => {
        const date = getWIBDateFromTimestamp(payment.verified_at)
        const item = chartMap.get(date)

        if (item) {
          item.amount += Number(payment.amount) || 0
        }
      })

      // Simpan data.
      setStats({
        totalBookings: bookingCounts.total,
        bookingsToday: bookingCounts.today,
        bookingsWeek: bookingCounts.week,

        revenueToday,
        revenueWeek,
        revenueMonth,

        dpMonth,
        remainingMonth,
        transferMonth,
        cashMonth,

        activeBikes: bikesResult.count ?? 0,
        totalUnits: units.length,
        availableUnits,
        unavailableUnits: units.length - availableUnits,
        customers: customersResult.count ?? 0,

        statusCounts: {
          pending: bookingCounts.pending,
          confirmed: bookingCounts.confirmed,
          ongoing: bookingCounts.ongoing,
          completed: bookingCounts.completed,
          cancelled: bookingCounts.cancelled,
        },
      })

      setWeeklyRevenue(chart)
      setRecentBookings(recentResult.data || [])
      setRecentPayments(validPayments.slice(0, 5))
      setLastUpdated(new Date())
    } catch (err) {
      console.error('DETAIL ERROR DASHBOARD:', err)
      setError(err.message || 'Gagal mengambil data dashboard.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  // =======================================================
  // NILAI GRAFIK
  // =======================================================

  const maxRevenue = Math.max(
    ...weeklyRevenue.map((item) => item.amount),
    1
  )

  const totalStatus = Object.values(stats.statusCounts).reduce(
    (total, value) => total + value,
    0
  )

  const totalMethod = stats.transferMonth + stats.cashMonth

  // =======================================================
  // LOADING
  // =======================================================

  if (loading && !lastUpdated) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <LoaderCircle size={25} className="animate-spin text-gray-600" />
        <p className="text-sm text-gray-500">
          Memuat data dashboard...
        </p>
      </div>
    )
  }

  // =======================================================
  // ERROR
  // =======================================================

  if (error && !lastUpdated) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-5">
        <div className="flex items-start gap-3">
          <AlertCircle size={20} className="shrink-0 text-red-600" />

          <div className="min-w-0">
            <p className="text-sm font-semibold text-red-700">
              Gagal memuat dashboard
            </p>

            <p className="mt-1 break-words text-xs text-gray-500">
              {error}
            </p>

            <button
              onClick={fetchDashboard}
              disabled={loading}
              className="mt-3 rounded-lg bg-[#111111] px-3 py-2 text-xs font-semibold text-white"
            >
              Coba lagi
            </button>
          </div>
        </div>
      </div>
    )
  }

  // =======================================================
  // TAMPILAN
  // =======================================================

  return (
    <div className="mx-auto max-w-7xl space-y-4 pb-6">

      {/* HEADER */}

      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
            DEROJAH ADMIN
          </p>

          <h1 className="mt-1 text-xl font-bold text-[#111111]">
            Dashboard
          </h1>

          <p className="mt-1 truncate text-xs capitalize text-gray-500">
            {currentDate}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboard}
          disabled={loading}
          className="flex h-10 shrink-0 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-700 shadow-sm active:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            className={loading ? 'animate-spin' : ''}
          />
          <span className="hidden sm:inline">
            Perbarui
          </span>
        </button>
      </header>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* STATISTIK UTAMA */}

      <section className="grid grid-cols-2 gap-3">
        <MiniStat
          title="Total Pesanan"
          value={formatNumber(stats.totalBookings)}
          icon={ClipboardList}
          color="text-blue-700"
          bg="bg-blue-50"
          link="/admin/bookings"
        />

        <MiniStat
          title="Pendapatan Bulan Ini"
          value={formatRupiah(stats.revenueMonth)}
          icon={Wallet}
          color="text-emerald-700"
          bg="bg-emerald-50"
        />

        <MiniStat
          title="Sepeda Aktif"
          value={formatNumber(stats.activeBikes)}
          icon={Bike}
          color="text-violet-700"
          bg="bg-violet-50"
          link="/admin/bikes"
        />

        <MiniStat
          title="Total Pelanggan"
          value={formatNumber(stats.customers)}
          icon={Users}
          color="text-orange-700"
          bg="bg-orange-50"
        />
      </section>

      {/* PENDAPATAN */}

      <section className="rounded-xl bg-[#111111] p-4 text-white shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400">
              Pendapatan Hari Ini
            </p>

            <p className="mt-1 text-2xl font-bold tracking-tight">
              {formatRupiah(stats.revenueToday)}
            </p>
          </div>

          <div className="rounded-xl bg-white/10 p-3">
            <TrendingUp size={21} />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/15 pt-3">
          <div>
            <p className="text-[10px] text-gray-400">
              Minggu Ini
            </p>
            <p className="mt-1 text-sm font-semibold">
              {formatRupiah(stats.revenueWeek)}
            </p>
          </div>

          <div>
            <p className="text-[10px] text-gray-400">
              Bulan Ini
            </p>
            <p className="mt-1 text-sm font-semibold">
              {formatRupiah(stats.revenueMonth)}
            </p>
          </div>
        </div>
      </section>

      {/* AKTIVITAS PESANAN */}

      <section className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#111111]">
              Aktivitas Pesanan
            </h2>
            <p className="mt-0.5 text-[10px] text-gray-400">
              Kondisi pesanan saat ini
            </p>
          </div>

          <Link
            to="/admin/bookings"
            className="text-[11px] font-semibold text-gray-500"
          >
            Lihat semua <ArrowUpRight size={12} className="inline" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {statusConfig.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.key}
                className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Icon
                    size={15}
                    className={`shrink-0 ${item.color}`}
                  />

                  <span className="truncate text-[11px] text-gray-600">
                    {item.label}
                  </span>
                </div>

                <span className="ml-2 text-sm font-bold text-[#111111]">
                  {formatNumber(stats.statusCounts[item.key])}
                </span>
              </div>
            )
          })}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-xs">
          <span className="text-gray-500">
            Pesanan hari ini
          </span>
          <span className="font-bold text-[#111111]">
            {formatNumber(stats.bookingsToday)}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="text-gray-500">
            Pesanan minggu ini
          </span>
          <span className="font-bold text-[#111111]">
            {formatNumber(stats.bookingsWeek)}
          </span>
        </div>
      </section>

      {/* GRAFIK RINGKAS */}

      <section className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#111111]">
              Pendapatan 7 Hari
            </h2>
            <p className="mt-0.5 text-[10px] text-gray-400">
              Pembayaran terverifikasi
            </p>
          </div>

          <TrendingUp size={17} className="text-gray-400" />
        </div>

        <div className="flex h-24 items-end gap-2">
          {weeklyRevenue.map((item) => {
            const height =
              item.amount > 0
                ? Math.max((item.amount / maxRevenue) * 100, 5)
                : 0

            const isToday = item.date === today

            return (
              <div
                key={item.date}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                title={`${item.date}: ${formatRupiah(item.amount)}`}
              >
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className={`w-full max-w-8 rounded-t-md ${
                      isToday ? 'bg-[#111111]' : 'bg-gray-200'
                    }`}
                    style={{ height: `${height}%` }}
                  />
                </div>

                <span className={`text-[9px] ${
                  isToday
                    ? 'font-bold text-[#111111]'
                    : 'text-gray-400'
                }`}>
                  {isToday ? 'Ini' : item.label}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {/* RINCIAN KEUANGAN DAN UNIT */}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <details className="group rounded-xl border border-gray-100 bg-white shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2">
                <CreditCard size={17} className="text-blue-700" />
              </div>

              <div>
                <p className="text-xs font-bold text-gray-800">
                  Rincian Pembayaran
                </p>
                <p className="mt-0.5 text-[10px] text-gray-400">
                  Bulan ini
                </p>
              </div>
            </div>

            <ChevronDown
              size={17}
              className="text-gray-400 transition group-open:rotate-180"
            />
          </summary>

          <div className="space-y-3 border-t border-gray-100 px-4 py-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">DP</span>
              <span className="font-semibold text-gray-800">
                {formatRupiah(stats.dpMonth)}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">Pelunasan</span>
              <span className="font-semibold text-gray-800">
                {formatRupiah(stats.remainingMonth)}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-gray-500">
                <Landmark size={13} />
                Transfer
              </span>
              <span className="font-semibold text-gray-800">
                {formatRupiah(stats.transferMonth)}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-gray-500">
                <Banknote size={13} />
                Tunai
              </span>
              <span className="font-semibold text-gray-800">
                {formatRupiah(stats.cashMonth)}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-xs">
              <span className="font-semibold text-gray-600">
                Total
              </span>
              <span className="font-bold text-[#111111]">
                {formatRupiah(totalMethod)}
              </span>
            </div>
          </div>
        </details>

        <details className="group rounded-xl border border-gray-100 bg-white shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-50 p-2">
                <Bike size={17} className="text-emerald-700" />
              </div>

              <div>
                <p className="text-xs font-bold text-gray-800">
                  Ketersediaan Unit
                </p>
                <p className="mt-0.5 text-[10px] text-gray-400">
                  Kondisi inventaris
                </p>
              </div>
            </div>

            <ChevronDown
              size={17}
              className="text-gray-400 transition group-open:rotate-180"
            />
          </summary>

          <div className="space-y-3 border-t border-gray-100 px-4 py-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">Total unit</span>
              <span className="font-semibold text-gray-800">
                {formatNumber(stats.totalUnits)}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-emerald-700">Tersedia</span>
              <span className="font-semibold text-emerald-700">
                {formatNumber(stats.availableUnits)}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-red-600">Tidak tersedia</span>
              <span className="font-semibold text-red-600">
                {formatNumber(stats.unavailableUnits)}
              </span>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{
                  width: `${
                    stats.totalUnits > 0
                      ? (stats.availableUnits / stats.totalUnits) * 100
                      : 0
                  }%`,
                }}
              />
            </div>

            <Link
              to="/admin/bikes"
              className="block border-t border-gray-100 pt-3 text-xs font-semibold text-gray-600"
            >
              Kelola sepeda <ArrowUpRight size={13} className="inline" />
            </Link>
          </div>
        </details>
      </section>

      {/* PESANAN TERBARU */}

      <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-2 p-4">
          <div>
            <h2 className="text-sm font-bold text-[#111111]">
              Pesanan Terbaru
            </h2>
            <p className="mt-0.5 text-[10px] text-gray-400">
              Lima pesanan terakhir
            </p>
          </div>

          <Link
            to="/admin/bookings"
            className="shrink-0 text-[11px] font-semibold text-gray-600"
          >
            Lihat semua <ArrowUpRight size={12} className="inline" />
          </Link>
        </div>

        <div className="divide-y divide-gray-100">
          {recentBookings.length > 0 ? (
            recentBookings.map((booking) => {
              const bikeNames = [
                ...new Set(
                  (booking.booking_items || [])
                    .map((item) => item.bikes?.name)
                    .filter(Boolean)
                ),
              ]

              return (
                <div
                  key={booking.id}
                  className="flex items-start justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-gray-800">
                      {booking.customers?.full_name || '-'}
                    </p>

                    <p className="mt-1 truncate text-[10px] text-gray-400">
                      {booking.booking_code || '-'}
                      {' · '}
                      {bikeNames.join(', ') || '-'}
                    </p>

                    <p className="mt-1 text-[10px] text-gray-400">
                      Sewa: {formatDate(booking.rental_date)}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold ${
                      statusStyles[booking.status] ||
                      'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {statusLabels[booking.status] ||
                      booking.status ||
                      '-'}
                  </span>
                </div>
              )
            })
          ) : (
            <p className="px-4 py-8 text-center text-xs text-gray-400">
              Belum ada pesanan.
            </p>
          )}
        </div>
      </section>

      {/* PEMBAYARAN TERBARU */}

      <details className="group overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <summary className="flex cursor-pointer list-none items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-50 p-2">
              <CheckCircle2 size={17} className="text-emerald-700" />
            </div>

            <div>
              <p className="text-xs font-bold text-gray-800">
                Pembayaran Terbaru
              </p>
              <p className="mt-0.5 text-[10px] text-gray-400">
                Pembayaran terverifikasi bulan ini
              </p>
            </div>
          </div>

          <ChevronDown
            size={17}
            className="text-gray-400 transition group-open:rotate-180"
          />
        </summary>

        <div className="divide-y divide-gray-100 border-t border-gray-100">
          {recentPayments.length > 0 ? (
            recentPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-800">
                    {payment.payment_type === 'dp'
                      ? 'Pembayaran DP'
                      : payment.payment_type === 'remaining'
                        ? 'Pembayaran Pelunasan'
                        : 'Pembayaran'}
                  </p>

                  <p className="mt-1 text-[10px] text-gray-400">
                    {payment.method === 'transfer'
                      ? 'Transfer'
                      : payment.method === 'cash'
                        ? 'Tunai'
                        : payment.method || '-'}
                    {' · '}
                    {formatDateTime(payment.verified_at)}
                  </p>
                </div>

                <p className="shrink-0 text-xs font-bold text-emerald-700">
                  {formatRupiah(payment.amount)}
                </p>
              </div>
            ))
          ) : (
            <p className="px-4 py-6 text-center text-xs text-gray-400">
              Belum ada pembayaran terverifikasi bulan ini.
            </p>
          )}
        </div>
      </details>

      {/* FOOTER */}

      <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-3 text-[9px] text-gray-400">
        <span>Data langsung dari Supabase</span>

        <span>
          {lastUpdated
            ? `Update ${lastUpdated.toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
                timeZone: 'Asia/Jakarta',
              })} WIB`
            : 'Belum diperbarui'}
        </span>
      </div>
    </div>
  )
}

export default Dashboard
