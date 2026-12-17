
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  CalendarDays,
  Clock3,
  Phone,
  UserRound,
  Bike,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'
import logo from '../../assets/logo hitam.png'

const formatRupiah = (amount) =>
  `Rp${Number(amount || 0).toLocaleString('id-ID')}`

const formatDate = (date) => {
  if (!date) return '-'

  return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const formatTime = (time) => (time ? String(time).slice(0, 5) : '-')

const formatDuration = (hours) => {
  const duration = Number(hours || 0)

  if (duration === 24) return '1 Hari'
  if (duration > 24 && duration % 24 === 0) {
    return `${duration / 24} Hari`
  }

  return `${duration} Jam`
}

const getBookingStatus = (status) => {
  switch (String(status || '').toLowerCase()) {
    case 'confirmed':
      return {
        label: 'Dikonfirmasi',
        color: 'text-blue-700',
        icon: CheckCircle2,
      }
    case 'completed':
      return {
        label: 'Selesai',
        color: 'text-green-700',
        icon: CheckCircle2,
      }
    case 'cancelled':
      return {
        label: 'Dibatalkan',
        color: 'text-red-600',
        icon: XCircle,
      }
    default:
      return {
        label: 'Menunggu Pembayaran',
        color: 'text-amber-700',
        icon: Clock3,
      }
  }
}

const getPaymentStatus = (status) => {
  switch (String(status || '').toLowerCase()) {
    case 'paid':
    case 'verified':
      return { label: 'Terverifikasi', color: 'text-green-700' }
    case 'rejected':
      return { label: 'Ditolak', color: 'text-red-600' }
    default:
      return { label: 'Menunggu Verifikasi', color: 'text-amber-700' }
  }
}

function BookingDetails({ booking }) {
  const payment = getPaymentStatus(booking.paymentStatus)
  const bikes = Array.isArray(booking.bikes) ? booking.bikes : []

  return (
    <div className="border-t border-black/10 bg-[#FAFAFA] px-4 py-5 sm:px-6">
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
        {/* Customer and rental details */}
        <div>
          <h4 className="mb-4 text-[10px] font-bold uppercase tracking-[0.16em] text-black/40">
            Informasi Penyewaan
          </h4>

          <div className="grid grid-cols-2 gap-x-4 gap-y-5">
            <div className="flex items-start gap-2">
              <UserRound size={15} className="mt-0.5 shrink-0 text-black/40" />
              <div className="min-w-0">
                <p className="text-[10px] text-black/40">Nama Pelanggan</p>
                <p className="mt-1 break-words text-xs font-semibold">
                  {booking.customerName || '-'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Phone size={15} className="mt-0.5 shrink-0 text-black/40" />
              <div className="min-w-0">
                <p className="text-[10px] text-black/40">Nomor Telepon</p>
                <p className="mt-1 break-words text-xs font-semibold">
                  {booking.customerPhone || '-'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <CalendarDays size={15} className="mt-0.5 shrink-0 text-black/40" />
              <div>
                <p className="text-[10px] text-black/40">Tanggal Sewa</p>
                <p className="mt-1 text-xs font-semibold">
                  {formatDate(booking.rentalDate)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock3 size={15} className="mt-0.5 shrink-0 text-black/40" />
              <div>
                <p className="text-[10px] text-black/40">Waktu Mulai</p>
                <p className="mt-1 text-xs font-semibold">
                  {formatTime(booking.startTime)} WIB
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock3 size={15} className="mt-0.5 shrink-0 text-black/40" />
              <div>
                <p className="text-[10px] text-black/40">Durasi Sewa</p>
                <p className="mt-1 text-xs font-semibold">
                  {formatDuration(booking.durationHours)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Payment details */}
        <div>
          <h4 className="mb-4 text-[10px] font-bold uppercase tracking-[0.16em] text-black/40">
            Rincian Pembayaran
          </h4>

          <div className="space-y-3">
            <div className="flex justify-between gap-3 text-xs">
              <span className="text-black/50">Total Penyewaan</span>
              <span className="font-semibold">
                {formatRupiah(booking.totalPrice)}
              </span>
            </div>

            <div className="flex justify-between gap-3 text-xs">
              <span className="text-black/50">DP (50%)</span>
              <span className="font-semibold">
                {formatRupiah(booking.dpAmount)}
              </span>
            </div>

            <div className="flex justify-between gap-3 border-t border-black/10 pt-3 text-xs">
              <span className="text-black/50">Sisa Pembayaran</span>
              <span className="font-bold">
                {formatRupiah(booking.remainingPayment)}
              </span>
            </div>

            <div className="flex justify-between gap-3 pt-1 text-xs">
              <span className="text-black/50">Status Pembayaran DP</span>
              <span className={`text-right font-semibold ${payment.color}`}>
                {payment.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bike list */}
      <div className="mt-7 border-t border-black/10 pt-5">
        <div className="mb-3 flex items-center justify-between">
          <h4 className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/40">
            Sepeda yang Disewa
          </h4>
          <span className="text-[10px] text-black/40">
            {bikes.length} jenis sepeda
          </span>
        </div>

        {bikes.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {bikes.map((bike, index) => (
              <div
                key={`${bike.name}-${index}`}
                className="flex items-center gap-3 border-b border-black/10 py-3"
              >
                {bike.image ? (
                  <img
                    src={bike.image}
                    alt={bike.name || 'Sepeda DEROJAH'}
                    className="h-11 w-14 shrink-0 bg-[#EEEEEE] object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-14 shrink-0 items-center justify-center bg-[#EEEEEE]">
                    <Bike size={19} className="text-black/35" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold">
                    {bike.name || 'Sepeda'}
                  </p>
                  <p className="mt-1 text-[10px] text-black/40">
                    {Number(bike.quantity || 1)} unit
                  </p>
                </div>

                <p className="shrink-0 text-xs font-semibold">
                  {formatRupiah(bike.unit_price)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-black/40">
            Informasi sepeda tidak tersedia.
          </p>
        )}
      </div>
    </div>
  )
}

function BookingResult({ booking, expanded, onToggle }) {
  const status = getBookingStatus(booking.bookingStatus)
  const StatusIcon = status.icon

  return (
    <div className="border-b border-black/15">
      {/* Desktop table row */}
      <div className="hidden grid-cols-[1.1fr_1.4fr_1.2fr_1.1fr_1fr_auto] items-center gap-4 py-4 md:grid">
        <div>
          <p className="text-xs font-bold">{booking.bookingCode}</p>
          <p className="mt-1 text-[10px] text-black/40">
            {formatDate(booking.createdAt?.slice(0, 10))}
          </p>
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-semibold">
            {booking.customerName || '-'}
          </p>
          <p className="mt-1 text-[10px] text-black/40">
            {booking.customerPhone || '-'}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium">
            {formatDate(booking.rentalDate)}
          </p>
          <p className="mt-1 text-[10px] text-black/40">
            {formatTime(booking.startTime)} WIB · {formatDuration(booking.durationHours)}
          </p>
        </div>

        <div className={`flex items-center gap-1.5 text-[11px] font-semibold ${status.color}`}>
          <StatusIcon size={13} />
          {status.label}
        </div>

        <p className="text-xs font-bold">
          {formatRupiah(booking.totalPrice)}
        </p>

        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-1 text-[10px] font-semibold text-black/60 transition hover:text-black"
        >
          {expanded ? 'Tutup' : 'Detail'}
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {/* Mobile table-like row */}
      <div className="py-4 md:hidden">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold">{booking.bookingCode}</p>
            <p className="mt-1 truncate text-xs text-black/55">
              {booking.customerName || '-'}
            </p>
            <p className="mt-1 text-[10px] text-black/40">
              {booking.customerPhone || '-'}
            </p>
          </div>

          <div className={`flex shrink-0 items-center gap-1 text-[10px] font-semibold ${status.color}`}>
            <StatusIcon size={12} />
            {status.label}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-black/10 pt-3">
          <div>
            <p className="text-[10px] text-black/40">Tanggal Sewa</p>
            <p className="mt-1 text-xs font-medium">
              {formatDate(booking.rentalDate)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-black/40">Waktu & Durasi</p>
            <p className="mt-1 text-xs font-medium">
              {formatTime(booking.startTime)} · {formatDuration(booking.durationHours)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-black/40">Total Pembayaran</p>
            <p className="mt-1 text-xs font-bold">
              {formatRupiah(booking.totalPrice)}
            </p>
          </div>
          <div className="flex items-end justify-end">
            <button
              type="button"
              onClick={onToggle}
              className="flex items-center gap-1 text-[10px] font-semibold text-black/60"
            >
              {expanded ? 'Tutup Detail' : 'Lihat Detail'}
              {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>
        </div>
      </div>

      {expanded && <BookingDetails booking={booking} />}
    </div>
  )
}

function TrackBooking() {
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState([])
  const [expandedIds, setExpandedIds] = useState([])
  const [hasSearched, setHasSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const toggleDetails = (id) => {
    setExpandedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    )
  }

  const handleSearch = async (event) => {
    event.preventDefault()

    const query = searchQuery.trim()

    if (query.length < 2) {
      setErrorMessage('Masukkan minimal 2 karakter untuk mencari pesanan.')
      setResults([])
      setHasSearched(false)
      return
    }

    setLoading(true)
    setErrorMessage('')
    setHasSearched(true)
    setResults([])
    setExpandedIds([])

    try {
      const { data, error } = await supabase.rpc('track_booking', {
        p_query: query,
      })

      if (error) throw error

      setResults(
        (data || []).map((row) => ({
          bookingId: row.booking_id,
          bookingCode: row.booking_code,
          customerName: row.customer_name,
          customerPhone: row.customer_phone,
          rentalDate: row.rental_date,
          startTime: row.start_time,
          durationHours: row.duration_hours,
          bookingStatus: row.booking_status,
          totalPrice: row.total_price,
          dpAmount: row.dp_amount,
          remainingPayment: row.remaining_payment,
          paymentStatus: row.payment_status,
          bikes: row.bikes || [],
          createdAt: row.created_at,
        }))
      )
    } catch (error) {
      console.error('Gagal mencari pesanan:', error)
      setErrorMessage(
        'Terjadi kesalahan saat mengambil data pesanan. Silakan coba kembali.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#111]">
      {/* Header */}
      <header className="border-b border-black/10 bg-white">
        <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link to="/" className="flex items-center">
            <img
              src={logo}
              alt="DEROJAH"
              className="h-8 w-auto object-contain"
            />
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-[10px] font-medium text-black/60 transition hover:text-black sm:text-xs"
          >
            <span className="hidden sm:inline">Kembali ke Beranda</span>
            <span className="sm:hidden">Beranda</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-16 pt-9 sm:px-8 sm:pt-12 lg:px-10">
        {/* Page title */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/40">
            DEROJAH BIKE RENTAL
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Lacak Pesanan
          </h1>
          <p className="mt-3 max-w-xl text-xs leading-6 text-black/50 sm:text-sm">
            Periksa status dan detail penyewaan sepeda menggunakan kode
            booking, nama, atau nomor telepon yang terdaftar.
          </p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="mt-7 max-w-3xl">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex h-12 min-w-0 flex-1 items-center gap-3 border border-black/15 bg-white px-4 focus-within:border-black">
              <Search size={17} className="shrink-0 text-black/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Nama, nomor telepon, atau kode booking"
                className="h-full w-full min-w-0 bg-transparent text-xs outline-none placeholder:text-black/35 sm:text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 items-center justify-center gap-2 bg-black px-7 text-xs font-semibold text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  Mencari...
                </>
              ) : (
                <>
                  <Search size={14} />
                  Cari Pesanan
                </>
              )}
            </button>
          </div>

          <p className="mt-2 text-[10px] text-black/40 sm:text-xs">
            Pencarian nama dapat menggunakan salah satu kata dari nama
            pelanggan.
          </p>
        </form>

        {/* Error */}
        {errorMessage && (
          <div className="mt-6 flex items-start gap-3 border-l-2 border-red-500 bg-red-50 px-4 py-3 text-xs text-red-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <p>{errorMessage}</p>
          </div>
        )}

        {/* Results */}
        {hasSearched && !loading && !errorMessage && (
          <section className="mt-12">
            <div className="flex items-end justify-between border-b border-black/20 pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40">
                  Hasil Pencarian
                </p>
                <h2 className="mt-1 text-lg font-bold sm:text-xl">
                  Daftar Pesanan
                </h2>
              </div>

              <p className="text-[10px] text-black/45 sm:text-xs">
                {results.length} pesanan ditemukan
              </p>
            </div>

            {results.length > 0 ? (
              <>
                {/* Desktop table header */}
                <div className="hidden grid-cols-[1.1fr_1.4fr_1.2fr_1.1fr_1fr_auto] gap-4 border-b border-black/15 py-3 md:grid">
                  {['Kode Booking', 'Pelanggan', 'Jadwal Sewa', 'Status', 'Total', ''].map(
                    (heading) => (
                      <p
                        key={heading}
                        className="text-[9px] font-bold uppercase tracking-[0.13em] text-black/40"
                      >
                        {heading}
                      </p>
                    )
                  )}
                </div>

                {results.map((booking) => (
                  <BookingResult
                    key={booking.bookingId}
                    booking={booking}
                    expanded={expandedIds.includes(booking.bookingId)}
                    onToggle={() => toggleDetails(booking.bookingId)}
                  />
                ))}
              </>
            ) : (
              <div className="py-14 text-center">
                <Search size={24} className="mx-auto text-black/25" />
                <h3 className="mt-4 text-sm font-bold">
                  Pesanan Tidak Ditemukan
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-black/45">
                  Periksa kembali nama, nomor telepon, atau kode booking yang
                  Anda masukkan.
                </p>
              </div>
            )}
          </section>
        )}

        {/* Initial state */}
        {!hasSearched && !loading && (
          <div className="mt-12 border-t border-black/10 py-5">
            <p className="text-[10px] leading-5 text-black/40 sm:text-xs">
              Masukkan informasi pesanan untuk melihat detail penyewaan dan
              status pembayaran Anda.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

export default TrackBooking
