
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  ChartColumn,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ArrowDownWideNarrow,
  Bike,
  TrendingUp,
  ClipboardList,
  ChevronDown,
  BarChart3,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)

const formatNumber = (value) =>
  new Intl.NumberFormat('id-ID').format(value || 0)

const getToday = () => {
  const now = new Date()
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  )

  return `${values.year}-${values.month}-${values.day}`
}

const getCurrentMonth = () => getToday().slice(0, 7)

const addOneDay = (dateString) => {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + 1))

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0'),
  ].join('-')
}

const formatDate = (value) =>
  new Date(`${value}T00:00:00+07:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })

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

const allocatePayment = (paymentAmount, items) => {
  const groupedItems = new Map()

  items.forEach((item) => {
    const bikeId = item.bike_id
    const quantity = Number(item.quantity || 1)
    const unitPrice = Number(item.unit_price || 0)
    const itemTotal = Math.max(0, unitPrice * quantity)

    if (!bikeId || itemTotal <= 0) return

    groupedItems.set(
      bikeId,
      (groupedItems.get(bikeId) || 0) + itemTotal
    )
  })

  const itemEntries = [...groupedItems.entries()]

  const totalItemPrice = itemEntries.reduce(
    (sum, [, amount]) => sum + amount,
    0
  )

  const amount = Math.round(Number(paymentAmount || 0))

  if (!totalItemPrice || amount <= 0) return []

  const allocations = itemEntries.map(([bikeId, itemTotal]) => {
    const exactShare = (itemTotal / totalItemPrice) * amount
    const floorShare = Math.floor(exactShare)

    return {
      bikeId,
      amount: floorShare,
      fraction: exactShare - floorShare,
    }
  })

  const allocatedTotal = allocations.reduce(
    (sum, item) => sum + item.amount,
    0
  )

  const remainder = amount - allocatedTotal

  const ranked = [...allocations].sort(
    (a, b) =>
      b.fraction - a.fraction ||
      String(a.bikeId).localeCompare(String(b.bikeId))
  )

  for (let index = 0; index < remainder; index += 1) {
    ranked[index % ranked.length].amount += 1
  }

  return allocations
    .filter((item) => item.amount > 0)
    .map((item) => ({
      bikeId: item.bikeId,
      amount: item.amount,
    }))
}

function StatItem({ icon: Icon, label, value, loading }) {
  return (
    <div className="min-w-0 rounded-lg border border-[#EAEAEA] bg-white p-3">
      <div className="flex items-center gap-1.5 text-[#888888]">
        <Icon size={13} />
        <span className="truncate text-[10px] font-medium sm:text-xs">
          {label}
        </span>
      </div>

      <p className="mt-2 text-lg font-bold leading-none text-[#111111] sm:text-xl">
        {loading ? '—' : value}
      </p>
    </div>
  )
}

function BikeRevenue() {
  const [periodMode, setPeriodMode] = useState('month')
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth())

  const [startDate, setStartDate] = useState(
    `${getCurrentMonth()}-01`
  )
  const [endDate, setEndDate] = useState(getToday())

  const [report, setReport] = useState([])
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [totalPayments, setTotalPayments] = useState(0)
  const [totalOrders, setTotalOrders] = useState(0)

  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [appliedPeriod, setAppliedPeriod] = useState({
    start: `${getCurrentMonth()}-01`,
    end: getToday(),
  })

  const fetchReport = useCallback(async (start, end) => {
    if (!start || !end || start > end) {
      setErrorMessage('Rentang tanggal tidak valid.')
      return
    }

    setLoading(true)
    setErrorMessage('')

    try {
      const endExclusive = addOneDay(end)

      // 1. Ambil pesanan berdasarkan tanggal penyewaan.
      // Pesanan yang dibatalkan tidak dimasukkan.
      const bookings = await fetchAllRows(
        supabase
          .from('bookings')
          .select('id, status, rental_date')
          .gte('rental_date', start)
          .lt('rental_date', endExclusive)
          .neq('status', 'cancelled')
          .order('rental_date', { ascending: true })
      )

      if (bookings.length === 0) {
        setReport([])
        setTotalRevenue(0)
        setTotalPayments(0)
        setTotalOrders(0)
        setAppliedPeriod({ start, end })
        return
      }

      const bookingIds = bookings
        .map((booking) => booking.id)
        .filter(Boolean)

      // 2. Ambil pembayaran yang sudah diverifikasi.
      const verifiedPayments = await fetchByIdChunks(
        bookingIds,
        (ids) =>
          supabase
            .from('payments')
            .select('booking_id, amount, verified_at')
            .in('booking_id', ids)
            .eq('status', 'verified')
            .order('verified_at', { ascending: true })
      )

      // 3. Pesanan memenuhi syarat jika:
      // - Sudah completed, atau
      // - Memiliki minimal satu pembayaran verified.
      const eligibleBookingIds = new Set()

      bookings.forEach((booking) => {
        if (booking.status === 'completed') {
          eligibleBookingIds.add(booking.id)
        }
      })

      verifiedPayments.forEach((payment) => {
        if (payment.booking_id) {
          eligibleBookingIds.add(payment.booking_id)
        }
      })

      const eligibleIds = [...eligibleBookingIds]

      if (eligibleIds.length === 0) {
        setReport([])
        setTotalRevenue(0)
        setTotalPayments(0)
        setTotalOrders(0)
        setAppliedPeriod({ start, end })
        return
      }

      // 4. Ambil rincian sepeda dari pesanan yang memenuhi syarat.
      const bookingItems = await fetchByIdChunks(
        eligibleIds,
        (ids) =>
          supabase
            .from('booking_items')
            .select('booking_id, bike_id, quantity, unit_price')
            .in('booking_id', ids)
      )

      // 5. Ambil nama sepeda dari database.
      const bikes = await fetchAllRows(
        supabase
          .from('bikes')
          .select('id, name')
      )

      const bikeMap = new Map(
        bikes.map((bike) => [bike.id, bike.name])
      )

      // 6. Kelompokkan item dan hitung jumlah pesanan unik.
      const itemsByBooking = new Map()
      const revenueByBike = new Map()
      const ordersByBike = new Map()
      const contributingOrders = new Set()

      bookingItems.forEach((item) => {
        const bikeId = item.bike_id
        const bookingId = item.booking_id

        if (
          !bikeId ||
          !bookingId ||
          !eligibleBookingIds.has(bookingId)
        ) {
          return
        }

        const currentItems = itemsByBooking.get(bookingId) || []
        currentItems.push(item)
        itemsByBooking.set(bookingId, currentItems)

        if (!revenueByBike.has(bikeId)) {
          revenueByBike.set(bikeId, 0)
        }

        const orderSet = ordersByBike.get(bikeId) || new Set()
        orderSet.add(bookingId)
        ordersByBike.set(bikeId, orderSet)

        contributingOrders.add(bookingId)
      })

      // 7. Alokasikan pembayaran verified secara proporsional.
      let calculatedRevenue = 0

      verifiedPayments.forEach((payment) => {
        if (!eligibleBookingIds.has(payment.booking_id)) return

        const amount = Math.round(Number(payment.amount || 0))
        const items = itemsByBooking.get(payment.booking_id) || []
        const allocations = allocatePayment(amount, items)

        allocations.forEach((allocation) => {
          const bikeId = allocation.bikeId

          revenueByBike.set(
            bikeId,
            (revenueByBike.get(bikeId) || 0) + allocation.amount
          )

          calculatedRevenue += allocation.amount
        })
      })

      // 8. Susun laporan.
      const result = [...revenueByBike.entries()]
        .map(([bikeId, revenue]) => ({
          bikeId,
          name: bikeMap.get(bikeId) || 'Sepeda tidak ditemukan',
          revenue,
          orderCount: ordersByBike.get(bikeId)?.size || 0,
        }))
        .sort(
          (a, b) =>
            b.revenue - a.revenue ||
            a.name.localeCompare(b.name)
        )

      setReport(result)
      setTotalRevenue(calculatedRevenue)
      setTotalPayments(verifiedPayments.length)
      setTotalOrders(contributingOrders.size)
      setAppliedPeriod({ start, end })
    } catch (error) {
      console.error('Gagal mengambil rekapitulasi sepeda:', error)

      setErrorMessage(
        error.message || 'Gagal mengambil data rekapitulasi.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchReport(`${getCurrentMonth()}-01`, getToday())
  }, [fetchReport])

  const handleApplyFilter = () => {
    let start
    let end

    if (periodMode === 'month') {
      if (!selectedMonth) {
        setErrorMessage('Silakan pilih bulan terlebih dahulu.')
        return
      }

      const [year, month] = selectedMonth.split('-').map(Number)
      const lastDay = new Date(year, month, 0).getDate()

      start = `${selectedMonth}-01`
      end = `${selectedMonth}-${String(lastDay).padStart(2, '0')}`
    } else {
      start = startDate
      end = endDate
    }

    if (!start || !end || start > end) {
      setErrorMessage(
        'Tanggal mulai tidak boleh melebihi tanggal akhir.'
      )
      return
    }

    fetchReport(start, end)
  }

  const periodLabel = useMemo(
    () =>
      `${formatDate(appliedPeriod.start)} - ${formatDate(
        appliedPeriod.end
      )}`,
    [appliedPeriod]
  )

  // Grafik diurutkan berdasarkan jumlah pesanan unik terbanyak.
  // Seluruh sepeda yang muncul dalam laporan ditampilkan.
  const mostRentedBikes = useMemo(
    () =>
      [...report].sort(
        (a, b) =>
          b.orderCount - a.orderCount ||
          a.name.localeCompare(b.name)
      ),
    [report]
  )

  const highestOrderCount = Math.max(
    1,
    ...mostRentedBikes.map((bike) => bike.orderCount)
  )

  const topBike = mostRentedBikes[0]

  return (
    <div className="min-h-screen bg-[#F7F7F7] px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-3 sm:space-y-5">

        {/* Header */}
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[#888888]">
              <ChartColumn size={14} />
              <span className="text-[10px] font-semibold uppercase tracking-wider">
                Laporan Admin
              </span>
            </div>

            <h1 className="mt-1 text-lg font-bold leading-tight text-[#111111] sm:text-2xl">
              Rekapitulasi Sepeda
            </h1>

            <p className="mt-1 text-[11px] leading-relaxed text-[#777777] sm:text-sm">
              Pendapatan dan statistik penyewaan sepeda.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              fetchReport(appliedPeriod.start, appliedPeriod.end)
            }
            disabled={loading}
            aria-label="Perbarui data"
            className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#555555] transition hover:bg-[#F2F2F2] disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? 'animate-spin' : ''}
            />
          </button>
        </header>

        {/* Filter Periode */}
        <section className="rounded-lg border border-[#E5E5E5] bg-white p-3 sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarDays size={15} className="text-[#555555]" />
              <h2 className="text-xs font-bold text-[#111111]">
                Periode Laporan
              </h2>
            </div>

            <span className="text-[10px] text-[#888888]">
              {periodLabel}
            </span>
          </div>

          <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-lg bg-[#F4F4F4] p-1">
            <button
              type="button"
              onClick={() => setPeriodMode('month')}
              className={`rounded-md px-3 py-2 text-[11px] font-semibold transition ${
                periodMode === 'month'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#666666]'
              }`}
            >
              Bulanan
            </button>

            <button
              type="button"
              onClick={() => setPeriodMode('range')}
              className={`rounded-md px-3 py-2 text-[11px] font-semibold transition ${
                periodMode === 'range'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#666666]'
              }`}
            >
              Rentang Tanggal
            </button>
          </div>

          {periodMode === 'month' ? (
            <input
              type="month"
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
              className="w-full rounded-md border border-[#E5E5E5] bg-white px-3 py-2.5 text-xs outline-none focus:border-[#111111] sm:max-w-xs"
            />
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[10px] font-medium text-[#777777]">
                  Tanggal Mulai
                </label>
                <input
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="w-full min-w-0 rounded-md border border-[#E5E5E5] px-2 py-2.5 text-[11px] outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-medium text-[#777777]">
                  Tanggal Akhir
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(event) => setEndDate(event.target.value)}
                  className="w-full min-w-0 rounded-md border border-[#E5E5E5] px-2 py-2.5 text-[11px] outline-none focus:border-[#111111]"
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleApplyFilter}
            disabled={loading}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-md bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {loading ? (
              <LoaderCircle size={14} className="animate-spin" />
            ) : (
              <ArrowDownWideNarrow size={14} />
            )}
            Tampilkan Laporan
          </button>
        </section>

        {/* Error */}
        {errorMessage && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">
                Gagal memuat laporan
              </p>
              <p className="mt-1">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Ringkasan Pendapatan */}
        <section className="rounded-lg bg-[#111111] p-4 text-white sm:rounded-xl sm:p-5">
          <div className="flex items-center gap-1.5 text-white/60">
            <TrendingUp size={14} />
            <span className="text-[10px] font-semibold uppercase tracking-wider">
              Total Pendapatan Terverifikasi
            </span>
          </div>

          <div className="mt-2">
            {loading ? (
              <div className="h-8 w-40 animate-pulse rounded bg-white/15" />
            ) : (
              <p className="text-2xl font-bold tracking-tight sm:text-3xl">
                {formatRupiah(totalRevenue)}
              </p>
            )}
          </div>

          <p className="mt-1 text-[10px] text-white/50">
            Berdasarkan pembayaran verified pada pesanan yang memenuhi syarat.
          </p>
        </section>

        {/* Statistik */}
        <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <StatItem
            icon={ClipboardList}
            label="Pesanan Berkontribusi"
            value={formatNumber(totalOrders)}
            loading={loading}
          />

          <StatItem
            icon={CalendarDays}
            label="Pembayaran Verified"
            value={formatNumber(totalPayments)}
            loading={loading}
          />

          <StatItem
            icon={Bike}
            label="Jenis Sepeda Disewa"
            value={formatNumber(report.length)}
            loading={loading}
          />
        </section>

        {/* Grafik Batang Vertikal */}
        <section className="rounded-lg border border-[#E5E5E5] bg-white p-3 sm:rounded-xl sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <BarChart3 size={15} className="text-[#555555]" />
                <h2 className="text-xs font-bold text-[#111111] sm:text-sm">
                  Sepeda Paling Banyak Disewakan
                </h2>
              </div>

              <p className="mt-1 text-[10px] text-[#888888]">
                Berdasarkan jumlah pesanan unik.
              </p>
            </div>

            <span className="shrink-0 rounded-md bg-[#F2F2F2] px-2 py-1 text-[9px] font-semibold text-[#666666]">
              {mostRentedBikes.length} SEPEDA
            </span>
          </div>

          {loading ? (
            <div className="flex h-56 items-center justify-center">
              <div className="text-center">
                <LoaderCircle
                  size={22}
                  className="mx-auto mb-2 animate-spin text-[#777777]"
                />
                <p className="text-xs text-[#888888]">
                  Memuat grafik...
                </p>
              </div>
            </div>
          ) : mostRentedBikes.length === 0 ? (
            <div className="py-8 text-center">
              <Bike size={24} className="mx-auto mb-2 text-[#BBBBBB]" />
              <p className="text-xs font-semibold text-[#555555]">
                Belum ada data penyewaan
              </p>
              <p className="mt-1 text-[10px] text-[#999999]">
                Grafik akan muncul setelah ada pesanan yang memenuhi syarat.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-5 overflow-x-auto pb-2">
                <div
                  className="flex h-56 items-end gap-3 border-b border-[#E5E5E5] px-2"
                  style={{
                    minWidth: `${Math.max(
                      320,
                      mostRentedBikes.length * 76
                    )}px`,
                  }}
                >
                  {mostRentedBikes.map((bike, index) => {
                    const barHeight =
                      bike.orderCount > 0
                        ? Math.max(
                            8,
                            (bike.orderCount / highestOrderCount) * 145
                          )
                        : 0

                    return (
                      <div
                        key={bike.bikeId}
                        className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                      >
                        <span className="mb-2 text-[10px] font-bold text-[#333333]">
                          {formatNumber(bike.orderCount)}
                        </span>

                        <div
                          className={`w-full max-w-12 rounded-t-md transition-all duration-500 ${
                            index === 0
                              ? 'bg-[#111111]'
                              : 'bg-[#A3A3A3]'
                          }`}
                          style={{ height: `${barHeight}px` }}
                          title={`${bike.name}: ${formatNumber(
                            bike.orderCount
                          )} pesanan`}
                        />

                        <span
                          className="mt-2 w-full truncate text-center text-[9px] font-medium text-[#666666]"
                          title={bike.name}
                        >
                          {bike.name}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#111111]" />
                    <span className="text-[9px] text-[#777777]">
                      Terbanyak
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#A3A3A3]" />
                    <span className="text-[9px] text-[#777777]">
                      Sepeda lainnya
                    </span>
                  </div>
                </div>

                <span className="text-[9px] text-[#999999]">
                  Gulir untuk melihat semua sepeda
                </span>
              </div>
            </>
          )}

          {!loading && topBike && (
            <div className="mt-4 border-t border-[#EEEEEE] pt-3">
              <p className="text-[10px] text-[#888888]">
                Sepeda paling banyak disewakan
              </p>

              <div className="mt-1 flex items-center justify-between gap-2">
                <p className="truncate text-xs font-bold text-[#111111]">
                  {topBike.name}
                </p>

                <p className="shrink-0 text-xs font-bold text-[#111111]">
                  {formatNumber(topBike.orderCount)} pesanan
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Rincian Pendapatan */}
        <section className="overflow-hidden rounded-lg border border-[#E5E5E5] bg-white sm:rounded-xl">
          <div className="flex items-center justify-between gap-2 border-b border-[#EEEEEE] px-3 py-3 sm:px-5">
            <div>
              <h2 className="text-xs font-bold text-[#111111] sm:text-sm">
                Pendapatan per Sepeda
              </h2>
              <p className="mt-0.5 text-[10px] text-[#888888]">
                Diurutkan berdasarkan pendapatan tertinggi.
              </p>
            </div>

            <span className="shrink-0 text-[10px] text-[#777777]">
              {loading ? 'Memuat...' : `${report.length} sepeda`}
            </span>
          </div>

          <div className="divide-y divide-[#EEEEEE] sm:hidden">
            {loading ? (
              <div className="px-4 py-9 text-center text-xs text-[#888888]">
                <LoaderCircle
                  size={18}
                  className="mx-auto mb-2 animate-spin"
                />
                Mengambil data...
              </div>
            ) : report.length === 0 ? (
              <div className="px-4 py-9 text-center">
                <ChartColumn
                  size={23}
                  className="mx-auto mb-2 text-[#BBBBBB]"
                />
                <p className="text-xs font-semibold text-[#555555]">
                  Belum ada riwayat penyewaan
                </p>
                <p className="mt-1 text-[10px] text-[#999999]">
                  Tidak ditemukan pesanan yang memenuhi syarat.
                </p>
              </div>
            ) : (
              <>
                {report.map((bike, index) => (
                  <div
                    key={bike.bikeId}
                    className="flex items-center justify-between gap-3 px-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F2F2F2] text-[10px] font-semibold text-[#666666]">
                        {index + 1}
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-semibold text-[#222222]">
                          {bike.name}
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#888888]">
                          {formatNumber(bike.orderCount)} pesanan
                        </p>
                      </div>
                    </div>

                    <p className="shrink-0 text-[11px] font-bold text-[#111111]">
                      {formatRupiah(bike.revenue)}
                    </p>
                  </div>
                ))}

                <div className="flex items-center justify-between bg-[#FAFAFA] px-3 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#555555]">
                    Total Pendapatan
                  </p>
                  <p className="text-xs font-bold text-[#111111]">
                    {formatRupiah(totalRevenue)}
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[540px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EEEEEE] bg-[#FAFAFA]">
                  <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-[#888888]">
                    No.
                  </th>
                  <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-[#888888]">
                    Nama Sepeda
                  </th>
                  <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-[#888888]">
                    Jumlah Pesanan
                  </th>
                  <th className="px-5 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-[#888888]">
                    Pendapatan
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="px-5 py-10 text-center text-xs text-[#888888]">
                      <LoaderCircle
                        size={19}
                        className="mx-auto mb-2 animate-spin"
                      />
                      Mengambil data...
                    </td>
                  </tr>
                ) : report.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-5 py-10 text-center text-xs text-[#888888]">
                      Belum ada riwayat penyewaan.
                    </td>
                  </tr>
                ) : (
                  report.map((bike, index) => (
                    <tr
                      key={bike.bikeId}
                      className="border-b border-[#F0F0F0] last:border-0 hover:bg-[#FAFAFA]"
                    >
                      <td className="px-5 py-3 text-xs text-[#888888]">
                        {index + 1}
                      </td>
                      <td className="px-5 py-3 text-xs font-semibold text-[#222222]">
                        {bike.name}
                      </td>
                      <td className="px-5 py-3 text-xs text-[#555555]">
                        {formatNumber(bike.orderCount)}
                      </td>
                      <td className="px-5 py-3 text-right text-xs font-bold text-[#111111]">
                        {formatRupiah(bike.revenue)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

              {!loading && report.length > 0 && (
                <tfoot>
                  <tr className="border-t border-[#DDDDDD] bg-[#FAFAFA]">
                    <td
                      colSpan="3"
                      className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-[#555555]"
                    >
                      Total Keseluruhan
                    </td>
                    <td className="px-5 py-3 text-right text-xs font-bold text-[#111111]">
                      {formatRupiah(totalRevenue)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </section>

        {/* Keterangan tambahan yang bisa dibuka */}
        <details className="group rounded-lg border border-[#E5E5E5] bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 text-[10px] font-semibold text-[#666666]">
            Keterangan perhitungan laporan
            <ChevronDown
              size={14}
              className="shrink-0 transition-transform group-open:rotate-180"
            />
          </summary>

          <div className="border-t border-[#EEEEEE] px-3 py-3 text-[10px] leading-relaxed text-[#777777]">
            <ul className="list-disc space-y-1.5 pl-4">
              <li>
                Pesanan yang dibatalkan tidak dimasukkan dalam laporan.
              </li>
              <li>
                Pesanan memenuhi syarat jika memiliki minimal satu pembayaran
                berstatus verified atau berstatus completed.
              </li>
              <li>
                Pendapatan dihitung dari pembayaran yang berstatus verified.
              </li>
              <li>
                Pesanan completed tanpa pembayaran verified tetap ditampilkan
                dengan pendapatan Rp0.
              </li>
              <li>
                Jumlah pesanan per sepeda dihitung berdasarkan pesanan unik,
                bukan jumlah transaksi pembayaran.
              </li>
              <li>
                Pembayaran untuk beberapa sepeda dialokasikan secara
                proporsional berdasarkan nilai masing-masing sepeda.
              </li>
              <li>
                Periode laporan mengikuti tanggal penyewaan, bukan tanggal
                pembayaran.
              </li>
            </ul>
          </div>
        </details>

        <p className="px-1 text-center text-[9px] text-[#AAAAAA]">
          Data laporan diambil langsung dari Supabase.
        </p>
      </div>
    </div>
  )
}

export default BikeRevenue
