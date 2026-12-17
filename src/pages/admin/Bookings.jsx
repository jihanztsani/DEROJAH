
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Search,
  Eye,
  CalendarDays,
  Bike,
  Users,
  Clock,
  CheckCircle2,
  Wallet,
  Banknote,
  Landmark,
  X,
  ChevronDown,
  Receipt,
  CircleDollarSign,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const toLocalDateString = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const getWeekRange = () => {
  const today = new Date()
  const day = today.getDay()
  const diff = day === 0 ? -6 : 1 - day

  const monday = new Date(today)
  monday.setDate(today.getDate() + diff)
  monday.setHours(0, 0, 0, 0)

  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)

  return {
    start: toLocalDateString(monday),
    end: toLocalDateString(sunday),
  }
}

const formatDate = (value) => {
  if (!value) return '-'

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)

  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const formatTime = (value) => {
  if (!value) return '-'
  return String(value).slice(0, 5)
}

const getEndTime = (startTime, duration) => {
  if (!startTime || !duration) return '-'

  const [hours, minutes] = startTime.split(':').map(Number)
  const date = new Date()

  date.setHours(hours, minutes, 0, 0)
  date.setMinutes(date.getMinutes() + Number(duration) * 60)

  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

const statusLabels = {
  pending: 'Menunggu',
  confirmed: 'Dikonfirmasi',
  ongoing: 'Sedang Berlangsung',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
  verified: 'Terverifikasi',
  rejected: 'Ditolak',
}

const paymentMethodLabels = {
  cash: 'Tunai',
  transfer: 'Transfer Bank',
}

function StatusBadge({ status }) {
  const styles = {
    pending: 'bg-[#F5F5F5] text-[#777777] border-[#E5E5E5]',
    confirmed: 'bg-[#E5E5E5] text-[#222222] border-[#D5D5D5]',
    ongoing: 'bg-[#EAEAEA] text-[#222222] border-[#D5D5D5]',
    completed: 'bg-[#DADADA] text-[#222222] border-[#CCCCCC]',
    cancelled: 'bg-white text-[#888888] border-[#E5E5E5]',
    verified: 'bg-[#E5E5E5] text-[#222222] border-[#D5D5D5]',
    rejected: 'bg-white text-red-600 border-red-200',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[status] ||
        'border-[#E5E5E5] bg-[#F5F5F5] text-[#666666]'
      }`}
    >
      {statusLabels[status] || status || '-'}
    </span>
  )
}

function Bookings() {
  const [bookings, setBookings] = useState([])
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [dateFilter, setDateFilter] = useState('today')

  const [selectedBooking, setSelectedBooking] = useState(null)

  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentNote, setPaymentNote] = useState('')
  const [showPaymentForm, setShowPaymentForm] = useState(false)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState('')
  const [actionError, setActionError] = useState('')

  // Mengambil data asli dari Supabase
  const fetchBookings = useCallback(async () => {
    setLoading(true)
    setPageError('')

    const { data, error } = await supabase
      .from('bookings')
      .select(`
        id,
        booking_code,
        customer_id,
        rental_date,
        start_time,
        duration_hours,
        status,
        notes,
        created_at,
        total_price,
        dp_amount,
        remaining_payment,
        customers (
          id,
          full_name,
          phone,
          email
        ),
        booking_items (
          id,
          quantity,
          unit_price,
          bikes (
            id,
            name
          )
        ),
        payments (
          id,
          payment_type,
          method,
          amount,
          status,
          proof_url,
          verified_by,
          verified_at,
          created_at
        )
      `)
      .order('rental_date', { ascending: false })
      .order('start_time', { ascending: true })

    if (error) {
      setPageError(error.message)
      setBookings([])
      setLoading(false)
      return
    }

    const formattedBookings = (data || []).map((booking) => ({
      ...booking,
      customer: booking.customers?.full_name || '-',
      phone: booking.customers?.phone || '-',
      email: booking.customers?.email || '-',

      bikes: (booking.booking_items || []).map((item) => ({
        id: item.id,
        name: item.bikes?.name || 'Sepeda tidak ditemukan',
        quantity: Number(item.quantity) || 0,
        unit_price: Number(item.unit_price) || 0,
      })),

      payments: (booking.payments || []).sort(
        (a, b) =>
          new Date(a.created_at || 0) -
          new Date(b.created_at || 0)
      ),

      total: Number(booking.total_price) || 0,
    }))

    setBookings(formattedBookings)
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  // Menghitung pembayaran yang sudah diverifikasi
  const getPaidAmount = (booking) =>
    (booking.payments || [])
      .filter((payment) => payment.status === 'verified')
      .reduce(
        (total, payment) => total + Number(payment.amount || 0),
        0
      )

  // Menghitung sisa pembayaran
  const getRemainingAmount = (booking) =>
    Math.max(booking.total - getPaidAmount(booking), 0)

  // Filter tanggal
  const filteredByDate = useMemo(() => {
    const today = toLocalDateString(new Date())
    const week = getWeekRange()

    return bookings.filter((booking) => {
      const rentalDate = booking.rental_date

      if (dateFilter === 'today') {
        return rentalDate === today
      }

      if (dateFilter === 'week') {
        return rentalDate >= week.start && rentalDate <= week.end
      }

      return true
    })
  }, [bookings, dateFilter])

  // Filter pencarian dan status
  const filteredBookings = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    return filteredByDate.filter((booking) => {
      const bikeNames = booking.bikes
        .map((bike) => bike.name)
        .join(' ')
        .toLowerCase()

      const matchesSearch =
        (booking.booking_code || '').toLowerCase().includes(keyword) ||
        booking.customer.toLowerCase().includes(keyword) ||
        booking.phone.toLowerCase().includes(keyword) ||
        bikeNames.includes(keyword)

      const matchesStatus =
        filterStatus === 'all' ||
        booking.status === filterStatus

      return matchesSearch && matchesStatus
    })
  }, [filteredByDate, search, filterStatus])

  // Statistik mengikuti filter tanggal
  const stats = useMemo(
    () => ({
      total: filteredByDate.length,
      pending: filteredByDate.filter(
        (booking) => booking.status === 'pending'
      ).length,
      confirmed: filteredByDate.filter(
        (booking) => booking.status === 'confirmed'
      ).length,
      completed: filteredByDate.filter(
        (booking) => booking.status === 'completed'
      ).length,
    }),
    [filteredByDate]
  )

  // Membuka detail
  const openBooking = (booking) => {
    setSelectedBooking(booking)
    setShowPaymentForm(false)
    setPaymentAmount('')
    setPaymentNote('')
    setPaymentMethod('cash')
    setActionError('')
  }

  // Memperbarui data lokal setelah perubahan
  const updateLocalBooking = (bookingId, updates) => {
    setBookings((current) =>
      current.map((booking) =>
        booking.id === bookingId
          ? { ...booking, ...updates }
          : booking
      )
    )

    setSelectedBooking((current) =>
      current?.id === bookingId
        ? { ...current, ...updates }
        : current
    )
  }

  // Verifikasi pembayaran DP
  const verifyDP = async () => {
    if (!selectedBooking || saving) return

    const pendingDP = selectedBooking.payments.filter(
      (payment) =>
        payment.payment_type === 'dp' &&
        payment.status === 'pending'
    )

    if (pendingDP.length === 0) return

    const confirmed = window.confirm(
      'Apakah kamu yakin ingin memverifikasi pembayaran DP ini?'
    )

    if (!confirmed) return

    setSaving(true)
    setActionError('')

    try {
      for (const payment of pendingDP) {
        const { error } = await supabase
          .from('payments')
          .update({
            status: 'verified',
            verified_at: new Date().toISOString(),
          })
          .eq('id', payment.id)

        if (error) throw error
      }

      const { error: bookingError } = await supabase
        .from('bookings')
        .update({ status: 'confirmed' })
        .eq('id', selectedBooking.id)
        .eq('status', 'pending')

      if (bookingError) throw bookingError

      await fetchBookings()
      
      const { data: refreshed, error: refreshError } = await supabase
        .from('bookings')
        .select(`
          id,
          booking_code,
          customer_id,
          rental_date,
          start_time,
          duration_hours,
          status,
          notes,
          created_at,
          total_price,
          dp_amount,
          remaining_payment,
          customers (id, full_name, phone, email),
          booking_items (id, quantity, unit_price, bikes (id, name)),
          payments (id, payment_type, method, amount, status, proof_url, verified_by, verified_at, created_at)
        `)
        .eq('id', selectedBooking.id)
        .single()

      if (refreshError) throw refreshError

      const updatedBooking = {
        ...refreshed,
        customer: refreshed.customers?.full_name || '-',
        phone: refreshed.customers?.phone || '-',
        email: refreshed.customers?.email || '-',
        bikes: (refreshed.booking_items || []).map((item) => ({
          id: item.id,
          name: item.bikes?.name || 'Sepeda tidak ditemukan',
          quantity: Number(item.quantity) || 0,
          unit_price: Number(item.unit_price) || 0,
        })),
        payments: (refreshed.payments || []).sort(
          (a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0)
        ),
        total: Number(refreshed.total_price) || 0,
      }

      setSelectedBooking(updatedBooking)
      setBookings((current) =>
        current.map((booking) =>
          booking.id === updatedBooking.id
            ? updatedBooking
            : booking
        )
      )
    } catch (error) {
      setActionError(error.message || 'Gagal memverifikasi DP.')
      await fetchBookings()
    } finally {
      setSaving(false)
    }
  }

  // Mencatat pembayaran pelunasan
  const recordPayment = async (event) => {
    event.preventDefault()

    if (!selectedBooking || saving) return

    const amount = Number(paymentAmount)
    const remaining = getRemainingAmount(selectedBooking)

    if (!Number.isFinite(amount) || amount <= 0 || amount > remaining) {
      setActionError('Nominal pembayaran tidak valid.')
      return
    }

    setSaving(true)
    setActionError('')

    try {
      const { error } = await supabase
        .from('payments')
        .insert({
          booking_id: selectedBooking.id,
          payment_type: 'remaining',
          method: paymentMethod,
          amount,
          status: 'verified',
          verified_at: new Date().toISOString(),
        })

      if (error) throw error

      // Perbarui sisa pembayaran yang tersimpan di bookings
      const newRemaining = Math.max(remaining - amount, 0)

      const { error: bookingError } = await supabase
        .from('bookings')
        .update({
          remaining_payment: newRemaining,
        })
        .eq('id', selectedBooking.id)

      if (bookingError) throw bookingError

      setShowPaymentForm(false)
      setPaymentAmount('')
      setPaymentNote('')

      await fetchBookings()

      const { data: refreshed, error: refreshError } = await supabase
        .from('bookings')
        .select(`
          id,
          booking_code,
          customer_id,
          rental_date,
          start_time,
          duration_hours,
          status,
          notes,
          created_at,
          total_price,
          dp_amount,
          remaining_payment,
          customers (id, full_name, phone, email),
          booking_items (id, quantity, unit_price, bikes (id, name)),
          payments (id, payment_type, method, amount, status, proof_url, verified_by, verified_at, created_at)
        `)
        .eq('id', selectedBooking.id)
        .single()

      if (refreshError) throw refreshError

      const updatedBooking = {
        ...refreshed,
        customer: refreshed.customers?.full_name || '-',
        phone: refreshed.customers?.phone || '-',
        email: refreshed.customers?.email || '-',
        bikes: (refreshed.booking_items || []).map((item) => ({
          id: item.id,
          name: item.bikes?.name || 'Sepeda tidak ditemukan',
          quantity: Number(item.quantity) || 0,
          unit_price: Number(item.unit_price) || 0,
        })),
        payments: (refreshed.payments || []).sort(
          (a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0)
        ),
        total: Number(refreshed.total_price) || 0,
      }

      setSelectedBooking(updatedBooking)
      setBookings((current) =>
        current.map((booking) =>
          booking.id === updatedBooking.id
            ? updatedBooking
            : booking
        )
      )
    } catch (error) {
      setActionError(error.message || 'Gagal menyimpan pembayaran.')
      await fetchBookings()
    } finally {
      setSaving(false)
    }
  }

  const closeModal = () => {
    if (saving) return

    setSelectedBooking(null)
    setShowPaymentForm(false)
    setActionError('')
  }

  const statCards = [
    {
      label: 'Total Penyewaan',
      value: stats.total,
      icon: CalendarDays,
    },
    {
      label: 'Menunggu',
      value: stats.pending,
      icon: Clock,
    },
    {
      label: 'Dikonfirmasi',
      value: stats.confirmed,
      icon: CheckCircle2,
    },
    {
      label: 'Selesai',
      value: stats.completed,
      icon: Bike,
    },
  ]

  const dateFilterLabels = {
    today: 'Pemesanan Hari Ini',
    week: 'Pemesanan Minggu Ini',
    all: 'Semua Pemesanan',
  }

  return (
    <div className="space-y-7 pb-10">

      {/* Judul */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#777777]">
            Pengelolaan Penyewaan
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#111111] md:text-3xl">
            Data Penyewaan
          </h1>

          <p className="mt-1 text-sm text-[#777777]">
            Kelola pemesanan pelanggan dan konfirmasi pembayaran.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-4 py-2.5 text-sm text-[#555555]">
          <CalendarDays size={16} />
          <span>
            {new Date().toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </span>
        </div>
      </div>

      {/* Filter tanggal */}
      <div className="flex flex-wrap gap-2">
        {[
          { value: 'today', label: 'Hari Ini' },
          { value: 'week', label: 'Minggu Ini' },
          { value: 'all', label: 'Semua Pemesanan' },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setDateFilter(item.value)}
            className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              dateFilter === item.value
                ? 'border-[#111111] bg-[#111111] text-white'
                : 'border-[#E5E5E5] bg-white text-[#555555] hover:border-[#111111]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="text-sm font-semibold text-[#333333]">
        {dateFilterLabels[dateFilter]}
      </p>

      {/* Statistik */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E5E5E5] bg-white p-4 transition hover:shadow-sm md:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#777777] md:text-sm">
                  {stat.label}
                </span>

                <div className="rounded-xl bg-[#F0F0F0] p-2 text-[#222222]">
                  <Icon size={18} />
                </div>
              </div>

              <p className="mt-4 text-2xl font-bold text-[#111111] md:text-3xl">
                {stat.value}
              </p>
            </div>
          )
        })}
      </div>

      {/* Pesan error */}
      {pageError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{pageError}</p>
        </div>
      )}

      {/* Tabel */}
      <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#EEEEEE] p-4 md:flex-row md:items-center md:justify-between md:p-5">
          <div>
            <h2 className="text-lg font-bold text-[#111111]">
              Seluruh Data Penyewaan
            </h2>

            <p className="mt-1 text-xs text-[#888888]">
              {filteredBookings.length} pemesanan ditemukan.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999999]"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pemesanan..."
                className="w-full rounded-xl border border-[#E5E5E5] bg-white py-2.5 pl-9 pr-3 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111] sm:w-56"
              />
            </div>

            <div className="relative">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#E5E5E5] bg-white py-2.5 pl-3 pr-9 text-sm text-[#333333] outline-none transition focus:border-[#111111] sm:w-44"
              >
                <option value="all">Semua Status</option>
                <option value="pending">Menunggu</option>
                <option value="confirmed">Dikonfirmasi</option>
                <option value="ongoing">Sedang Berlangsung</option>
                <option value="completed">Selesai</option>
                <option value="cancelled">Dibatalkan</option>
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#888888]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-[#F5F5F5]">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                <th className="px-5 py-4">Kode Penyewaan</th>
                <th className="px-5 py-4">Pelanggan</th>
                <th className="px-5 py-4">Sepeda</th>
                <th className="px-5 py-4">Jadwal Sewa</th>
                <th className="px-5 py-4">Total Biaya</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Tindakan</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#EEEEEE]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-16 text-center">
                    <LoaderCircle
                      size={28}
                      className="mx-auto animate-spin text-[#777777]"
                    />
                    <p className="mt-3 text-sm text-[#888888]">
                      Memuat data penyewaan...
                    </p>
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <div className="mx-auto mb-3 w-fit rounded-full bg-[#F0F0F0] p-3 text-[#888888]">
                      <Search size={22} />
                    </div>

                    <p className="text-sm font-semibold text-[#444444]">
                      {search || filterStatus !== 'all'
                        ? 'Data penyewaan tidak ditemukan'
                        : 'Belum ada pemesanan'}
                    </p>

                    <p className="mt-1 text-xs text-[#999999]">
                      {dateFilter === 'today'
                        ? 'Tidak ada pemesanan untuk hari ini.'
                        : dateFilter === 'week'
                          ? 'Tidak ada pemesanan untuk minggu ini.'
                          : 'Data pemesanan belum tersedia.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition hover:bg-[#FAFAFA]"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-[#111111]">
                        {booking.booking_code}
                      </p>

                      <p className="mt-1 text-xs text-[#999999]">
                        {formatDate(booking.rental_date)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-[#222222]">
                        {booking.customer}
                      </p>

                      <p className="mt-1 text-xs text-[#999999]">
                        {booking.phone}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        {booking.bikes.map((bike) => (
                          <div
                            key={bike.id}
                            className="flex items-center gap-2 text-sm text-[#555555]"
                          >
                            <Bike size={15} className="shrink-0" />
                            <span>
                              {bike.name} × {bike.quantity}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-[#444444]">
                        {formatTime(booking.start_time)} -{' '}
                        {getEndTime(
                          booking.start_time,
                          booking.duration_hours
                        )}
                      </p>

                      <p className="mt-1 text-xs text-[#999999]">
                        {booking.duration_hours} jam
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-[#222222]">
                        {formatRupiah(booking.total)}
                      </p>

                      <p className="mt-1 text-xs text-[#999999]">
                        Dibayar: {formatRupiah(getPaidAmount(booking))}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={booking.status} />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openBooking(booking)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#333333]"
                      >
                        <Eye size={14} />
                        Lihat Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#EEEEEE] px-5 py-4">
          <p className="text-xs text-[#999999]">
            Menampilkan {filteredBookings.length} dari{' '}
            {filteredByDate.length} pemesanan pada periode ini.
          </p>
        </div>
      </div>

      {/* Modal detail */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm md:p-6"
          onClick={closeModal}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#F7F7F7] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EEEEEE] bg-white px-5 py-4 md:px-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#999999]">
                  Detail Penyewaan
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#111111]">
                  {selectedBooking.booking_code}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl p-2 text-[#888888] transition hover:bg-[#F0F0F0] hover:text-[#111111]"
                aria-label="Tutup"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5 md:p-6">

              {/* Pelanggan */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Users size={17} />
                  <h3 className="text-sm font-bold text-[#111111]">
                    Informasi Pelanggan
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-[#999999]">Nama Pelanggan</p>
                    <p className="mt-1 text-sm font-semibold text-[#333333]">
                      {selectedBooking.customer}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#999999]">Nomor Telepon</p>
                    <p className="mt-1 text-sm font-semibold text-[#333333]">
                      {selectedBooking.phone}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-xs text-[#999999]">Email</p>
                    <p className="mt-1 text-sm font-semibold text-[#333333]">
                      {selectedBooking.email || '-'}
                    </p>
                  </div>
                </div>
              </section>

              {/* Informasi penyewaan */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Bike size={17} />
                  <h3 className="text-sm font-bold text-[#111111]">
                    Informasi Penyewaan
                  </h3>
                </div>

                <div className="space-y-3">
                  {selectedBooking.bikes.map((bike) => (
                    <div
                      key={bike.id}
                      className="flex items-center justify-between border-b border-[#EEEEEE] pb-3 last:border-0 last:pb-0"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#333333]">
                          {bike.name}
                        </p>
                        <p className="mt-1 text-xs text-[#999999]">
                          {bike.quantity} sepeda
                        </p>
                      </div>

                      <p className="text-sm font-semibold text-[#333333]">
                        {formatRupiah(
                          bike.unit_price * bike.quantity
                        )}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#EEEEEE] pt-4">
                  <div>
                    <p className="text-xs text-[#999999]">Tanggal Sewa</p>
                    <p className="mt-1 text-sm font-semibold text-[#333333]">
                      {formatDate(selectedBooking.rental_date)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#999999]">Durasi</p>
                    <p className="mt-1 text-sm font-semibold text-[#333333]">
                      {selectedBooking.duration_hours} jam
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#999999]">Waktu Mulai</p>
                    <p className="mt-1 text-sm font-semibold text-[#333333]">
                      {formatTime(selectedBooking.start_time)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#999999]">Waktu Selesai</p>
                    <p className="mt-1 text-sm font-semibold text-[#333333]">
                      {getEndTime(
                        selectedBooking.start_time,
                        selectedBooking.duration_hours
                      )}
                    </p>
                  </div>
                </div>

                {selectedBooking.notes && (
                  <div className="mt-4 border-t border-[#EEEEEE] pt-4">
                    <p className="text-xs text-[#999999]">Catatan</p>
                    <p className="mt-1 text-sm text-[#444444]">
                      {selectedBooking.notes}
                    </p>
                  </div>
                )}
              </section>

              {/* Status */}
              <section className="flex items-center justify-between rounded-xl border border-[#E5E5E5] bg-white p-4">
                <span className="text-sm font-bold text-[#111111]">
                  Status Penyewaan
                </span>

                <StatusBadge status={selectedBooking.status} />
              </section>

              {/* Ringkasan pembayaran */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Wallet size={17} />
                  <h3 className="text-sm font-bold text-[#111111]">
                    Ringkasan Pembayaran
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#777777]">Total Biaya Sewa</span>
                    <span className="font-semibold text-[#333333]">
                      {formatRupiah(selectedBooking.total)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#777777]">Total Sudah Dibayar</span>
                    <span className="font-semibold text-[#333333]">
                      {formatRupiah(getPaidAmount(selectedBooking))}
                    </span>
                  </div>

                  <div className="flex justify-between border-t border-dashed border-[#DDDDDD] pt-3">
                    <span className="text-sm font-semibold text-[#444444]">
                      Sisa Pembayaran
                    </span>

                    <span className="text-lg font-bold text-[#111111]">
                      {formatRupiah(getRemainingAmount(selectedBooking))}
                    </span>
                  </div>
                </div>
              </section>

              {/* Riwayat pembayaran */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Receipt size={17} />
                    <h3 className="text-sm font-bold text-[#111111]">
                      Riwayat Pembayaran
                    </h3>
                  </div>

                  <span className="text-xs text-[#999999]">
                    {selectedBooking.payments.length} transaksi
                  </span>
                </div>

                <div className="space-y-3">
                  {selectedBooking.payments.length === 0 ? (
                    <p className="py-4 text-center text-xs text-[#999999]">
                      Belum ada pembayaran.
                    </p>
                  ) : (
                    selectedBooking.payments.map((payment) => (
                      <div
                        key={payment.id}
                        className="rounded-xl border border-[#EEEEEE] p-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-[#333333]">
                              {payment.payment_type === 'dp'
                                ? 'Uang Muka (DP)'
                                : 'Pelunasan'}
                            </p>

                            <p className="mt-1 text-xs text-[#999999]">
                              {payment.created_at
                                ? new Date(
                                    payment.created_at
                                  ).toLocaleString('id-ID')
                                : '-'}
                            </p>
                          </div>

                          <StatusBadge status={payment.status} />
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs text-[#777777]">
                            {payment.method === 'cash' ? (
                              <Banknote size={15} />
                            ) : (
                              <Landmark size={15} />
                            )}

                            {paymentMethodLabels[payment.method] ||
                              payment.method}
                          </div>

                          <p className="text-sm font-bold text-[#111111]">
                            {formatRupiah(payment.amount)}
                          </p>
                        </div>

                        {payment.proof_url && (
                          <a
                            href={payment.proof_url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-3 inline-block text-xs font-semibold text-[#333333] underline"
                          >
                            Lihat Bukti Pembayaran
                          </a>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </section>

              {/* Verifikasi DP */}
              {selectedBooking.payments.some(
                (payment) =>
                  payment.payment_type === 'dp' &&
                  payment.status === 'pending'
              ) && (
                <div className="rounded-xl border border-[#D5D5D5] bg-[#F0F0F0] p-4">
                  <div className="flex items-start gap-3">
                    <Clock size={19} className="mt-0.5 text-[#444444]" />

                    <div className="flex-1">
                      <p className="text-sm font-bold text-[#222222]">
                        DP Menunggu Verifikasi
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-[#777777]">
                        Periksa bukti transfer pelanggan sebelum
                        mengonfirmasi pembayaran uang muka.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={verifyDP}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#111111] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#333333] disabled:opacity-50"
                  >
                    {saving && (
                      <LoaderCircle size={16} className="animate-spin" />
                    )}
                    Konfirmasi Pembayaran DP
                  </button>
                </div>
              )}

              {/* Form pelunasan */}
              {getRemainingAmount(selectedBooking) > 0 &&
                !selectedBooking.payments.some(
                  (payment) =>
                    payment.payment_type === 'dp' &&
                    payment.status === 'pending'
                ) && (
                  <section className="rounded-xl border border-[#DDDDDD] bg-[#F0F0F0] p-4">
                    <div className="flex items-center gap-2">
                      <CircleDollarSign size={18} />
                      <h3 className="text-sm font-bold text-[#111111]">
                        Catat Pelunasan
                      </h3>
                    </div>

                    {!showPaymentForm ? (
                      <>
                        <p className="mt-2 text-xs leading-relaxed text-[#777777]">
                          Catat pembayaran sisa biaya sewa melalui tunai
                          atau transfer bank.
                        </p>

                        <button
                          type="button"
                          onClick={() => {
                            setPaymentAmount(
                              String(getRemainingAmount(selectedBooking))
                            )
                            setShowPaymentForm(true)
                            setActionError('')
                          }}
                          className="mt-4 w-full rounded-xl bg-[#111111] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#333333]"
                        >
                          + Tambah Pelunasan
                        </button>
                      </>
                    ) : (
                      <form
                        onSubmit={recordPayment}
                        className="mt-4 space-y-4"
                      >
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-[#555555]">
                            Nominal Pembayaran
                          </label>

                          <input
                            type="number"
                            min="1"
                            max={getRemainingAmount(selectedBooking)}
                            required
                            value={paymentAmount}
                            onChange={(e) =>
                              setPaymentAmount(e.target.value)
                            }
                            className="w-full rounded-xl border border-[#DDDDDD] bg-white px-3 py-3 text-sm text-[#111111] outline-none transition focus:border-[#111111]"
                            placeholder="Masukkan nominal pembayaran"
                          />

                          <p className="mt-1 text-xs text-[#777777]">
                            Sisa pembayaran:{' '}
                            {formatRupiah(
                              getRemainingAmount(selectedBooking)
                            )}
                          </p>
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-semibold text-[#555555]">
                            Metode Pembayaran
                          </label>

                          <div className="grid grid-cols-2 gap-2">
                            {[
                              { value: 'cash', label: 'Tunai' },
                              { value: 'transfer', label: 'Transfer Bank' },
                            ].map((method) => (
                              <button
                                key={method.value}
                                type="button"
                                onClick={() =>
                                  setPaymentMethod(method.value)
                                }
                                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                                  paymentMethod === method.value
                                    ? 'border-[#111111] bg-[#111111] text-white'
                                    : 'border-[#DDDDDD] bg-white text-[#555555] hover:border-[#111111]'
                                }`}
                              >
                                {method.value === 'cash' ? (
                                  <Banknote size={17} />
                                ) : (
                                  <Landmark size={17} />
                                )}

                                {method.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-[#555555]">
                            Catatan (Opsional)
                          </label>

                          <input
                            type="text"
                            value={paymentNote}
                            onChange={(e) =>
                              setPaymentNote(e.target.value)
                            }
                            className="w-full rounded-xl border border-[#DDDDDD] bg-white px-3 py-3 text-sm text-[#111111] outline-none transition focus:border-[#111111]"
                            placeholder="Catatan pembayaran..."
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => {
                              setShowPaymentForm(false)
                              setActionError('')
                            }}
                            className="flex-1 rounded-xl border border-[#DDDDDD] bg-white px-3 py-3 text-sm font-semibold text-[#555555] transition hover:bg-[#F5F5F5]"
                          >
                            Batal
                          </button>

                          <button
                            type="submit"
                            disabled={saving}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#111111] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#333333] disabled:opacity-50"
                          >
                            {saving && (
                              <LoaderCircle
                                size={16}
                                className="animate-spin"
                              />
                            )}
                            Simpan Pembayaran
                          </button>
                        </div>
                      </form>
                    )}
                  </section>
                )}

              {/* Lunas */}
              {getRemainingAmount(selectedBooking) === 0 && (
                <div className="flex items-center gap-3 rounded-xl border border-[#D5D5D5] bg-[#EEEEEE] p-4">
                  <CheckCircle2 size={21} className="text-[#333333]" />

                  <div>
                    <p className="text-sm font-bold text-[#222222]">
                      Pembayaran Telah Lunas
                    </p>

                    <p className="mt-1 text-xs text-[#777777]">
                      Seluruh biaya penyewaan telah dibayar dan dicatat.
                    </p>
                  </div>
                </div>
              )}

              {/* Error tindakan */}
              {actionError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{actionError}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-[#EEEEEE] bg-white px-5 py-4 md:px-6">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="w-full rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm font-semibold text-[#555555] transition hover:bg-[#F5F5F5] hover:text-[#111111] disabled:opacity-50"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Bookings
