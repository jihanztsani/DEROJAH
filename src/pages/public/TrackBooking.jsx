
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
    month: 'long',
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

    case 'ongoing':
      return {
        label: 'Sedang Berlangsung',
        color: 'text-blue-700',
        icon: Clock3,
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
      return {
        label: 'Terverifikasi',
        color: 'text-green-700',
      }

    case 'rejected':
      return {
        label: 'Ditolak',
        color: 'text-red-600',
      }

    default:
      return {
        label: 'Menunggu Verifikasi',
        color: 'text-amber-700',
      }
  }
}

function BookingDetails({ booking }) {
  const payment = getPaymentStatus(booking.paymentStatus)
  const bikes = Array.isArray(booking.bikes) ? booking.bikes : []

  return (
    <div className="border-t border-black/10 bg-[#FAFAFA] px-4 py-5 sm:px-6">
      <div className="grid gap-8 md:grid-cols-2">

        {/* Informasi penyewaan */}
        <div>
          <h4 className="mb-4 text-[10px] font-semibold uppercase tracking-wider text-black/40">
            Informasi Penyewaan
          </h4>

          <div className="grid grid-cols-2 gap-x-5 gap-y-5">
            <div className="flex items-start gap-2">
              <UserRound
                size={15}
                className="mt-0.5 shrink-0 text-black/40"
              />

              <div className="min-w-0">
                <p className="text-[10px] text-black/40">
                  Nama Pelanggan
                </p>

                <p className="mt-1 break-words text-xs font-medium">
                  {booking.customerName || '-'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Phone
                size={15}
                className="mt-0.5 shrink-0 text-black/40"
              />

              <div className="min-w-0">
                <p className="text-[10px] text-black/40">
                  Nomor Telepon
                </p>

                <p className="mt-1 break-words text-xs font-medium">
                  {booking.customerPhone || '-'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <CalendarDays
                size={15}
                className="mt-0.5 shrink-0 text-black/40"
              />

              <div>
                <p className="text-[10px] text-black/40">
                  Tanggal Sewa
                </p>

                <p className="mt-1 text-xs font-medium">
                  {formatDate(booking.rentalDate)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock3
                size={15}
                className="mt-0.5 shrink-0 text-black/40"
              />

              <div>
                <p className="text-[10px] text-black/40">
                  Waktu Mulai
                </p>

                <p className="mt-1 text-xs font-medium">
                  {formatTime(booking.startTime)} WIB
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock3
                size={15}
                className="mt-0.5 shrink-0 text-black/40"
              />

              <div>
                <p className="text-[10px] text-black/40">
                  Durasi Sewa
                </p>

                <p className="mt-1 text-xs font-medium">
                  {formatDuration(booking.durationHours)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Rincian pembayaran */}
        <div>
          <h4 className="mb-4 text-[10px] font-semibold uppercase tracking-wider text-black/40">
            Rincian Pembayaran
          </h4>

          <div className="space-y-3">
            <div className="flex justify-between gap-3 text-xs">
              <span className="text-black/50">
                Total Penyewaan
              </span>

              <span className="font-medium">
                {formatRupiah(booking.totalPrice)}
              </span>
            </div>

            <div className="flex justify-between gap-3 text-xs">
              <span className="text-black/50">
                DP (50%)
              </span>

              <span className="font-medium">
                {formatRupiah(booking.dpAmount)}
              </span>
            </div>

            <div className="flex justify-between gap-3 border-t border-black/10 pt-3 text-xs">
              <span className="text-black/50">
                Sisa Pembayaran
              </span>

              <span className="font-semibold">
                {formatRupiah(booking.remainingPayment)}
              </span>
            </div>

            <div className="flex justify-between gap-3 pt-1 text-xs">
              <span className="text-black/50">
                Status Pembayaran DP
              </span>

              <span className={`text-right font-medium ${payment.color}`}>
                {payment.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sepeda yang disewa */}
      <div className="mt-7 border-t border-black/10 pt-5">
        <h4 className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-black/40">
          Sepeda yang Disewa
        </h4>

        {bikes.length > 0 ? (
          <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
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
                  <p className="truncate text-xs font-medium">
                    {bike.name || 'Sepeda'}
                  </p>

                  <p className="mt-1 text-[10px] text-black/40">
                    {Number(bike.quantity || 1)} unit
                  </p>
                </div>

                <p className="shrink-0 text-xs font-medium">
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
    <div className="border-b border-black/10">

      {/* Desktop */}
      <div className="hidden grid-cols-[1.1fr_1.4fr_1.2fr_1.2fr_1fr_auto] items-center gap-4 py-4 md:grid">
        <div>
          <p className="text-xs font-semibold">
            {booking.bookingCode}
          </p>

          <p className="mt-1 text-[10px] text-black/40">
            {formatDate(booking.createdAt?.slice(0, 10))}
          </p>
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-medium">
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

        <div className={`flex items-center gap-1.5 text-[11px] font-medium ${status.color}`}>
          <StatusIcon size={13} />
          {status.label}
        </div>

        <p className="text-xs font-semibold">
          {formatRupiah(booking.totalPrice)}
        </p>

        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-1 text-[10px] font-medium text-black/50 transition hover:text-black"
        >
          Detail
          {expanded ? (
            <ChevronUp size={14} />
          ) : (
            <ChevronDown size={14} />
          )}
        </button>
      </div>

      {/* Mobile */}
      <div className="py-4 md:hidden">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold">
              {booking.bookingCode}
            </p>

            <p className="mt-1 truncate text-xs text-black/60">
              {booking.customerName || '-'}
            </p>

            <p className="mt-1 text-[10px] text-black/40">
              {booking.customerPhone || '-'}
            </p>
          </div>

          <div className={`flex shrink-0 items-center gap-1 text-[10px] font-medium ${status.color}`}>
            <StatusIcon size={12} />
            {status.label}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-black/10 pt-3">
          <div>
            <p className="text-[10px] text-black/40">
              Tanggal Sewa
            </p>

            <p className="mt-1 text-xs font-medium">
              {formatDate(booking.rentalDate)}
            </p>
          </div>

          <div>
            <p className="text-[10px] text-black/40">
              Waktu & Durasi
            </p>

            <p className="mt-1 text-xs font-medium">
              {formatTime(booking.startTime)} · {formatDuration(booking.durationHours)}
            </p>
          </div>

          <div>
            <p className="text-[10px] text-black/40">
              Total Pembayaran
            </p>

            <p className="mt-1 text-xs font-semibold">
              {formatRupiah(booking.totalPrice)}
            </p>
          </div>

          <div className="flex items-end justify-end">
            <button
              type="button"
              onClick={onToggle}
              className="flex items-center gap-1 text-[10px] font-medium text-black/60"
            >
              {expanded ? 'Tutup Detail' : 'Lihat Detail'}

              {expanded ? (
                <ChevronUp size={13} />
              ) : (
                <ChevronDown size={13} />
              )}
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
    <div className="min-h-screen bg-[#F5F5F5] text-[#111111]">

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#111111]">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link to="/" className="flex items-center">
            <img
              src={logo}
              alt="DEROJAH"
              className="h-9 w-auto object-contain brightness-0 invert"
            />
          </Link>

          <Link
            to="/"
            className="text-xs font-medium text-white/70 transition hover:text-white"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14 lg:px-10">

        {/* Judul */}
        <div className="max-w-2xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/40">
            DEROJAH BIKE RENTAL
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Lacak Pesanan
          </h1>

          <p className="mt-2 text-xs leading-6 text-black/50 sm:text-sm">
            Masukkan kode booking, nama, atau nomor telepon untuk melihat
            informasi pesanan Anda.
          </p>
        </div>

        {/* Pencarian */}
        <form onSubmit={handleSearch} className="mt-7 max-w-2xl">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-full border border-black/15 bg-white px-5 transition focus-within:border-black">
              <Search
                size={17}
                className="shrink-0 text-black/40"
              />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Nama, nomor WhatsApp, atau kode booking"
                className="h-full w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-black/35"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#111111] px-7 text-xs font-medium text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Search size={15} />
              Cari Pesanan
            </button>
          </div>

          <p className="mt-2 pl-5 text-[10px] text-black/40">
            Gunakan informasi yang terdaftar saat melakukan pemesanan.
          </p>
        </form>

        {/* Error */}
        {errorMessage && (
          <div className="mt-6 flex max-w-2xl items-start gap-3 border border-red-200 bg-white px-4 py-3 text-xs text-red-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <p>{errorMessage}</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="mt-10 flex items-center gap-3 text-xs text-black/50">
            <RefreshCw size={16} className="animate-spin" />
            Sedang mencari pesanan...
          </div>
        )}

        {/* Hasil pencarian */}
        {hasSearched && !loading && !errorMessage && (
          <section className="mt-10">
            <div className="flex items-center justify-between border-b border-black/15 pb-4">
              <div>
                <h2 className="text-sm font-semibold">
                  Hasil Pencarian
                </h2>

                <p className="mt-1 text-[10px] text-black/40">
                  Daftar pesanan berdasarkan informasi yang dimasukkan.
                </p>
              </div>

              <span className="text-xs text-black/45">
                {results.length} pesanan
              </span>
            </div>

            {results.length > 0 ? (
              <>
                <div className="hidden grid-cols-[1.1fr_1.4fr_1.2fr_1.2fr_1fr_auto] gap-4 border-b border-black/10 py-3 md:grid">
                  {[
                    'Kode Booking',
                    'Pelanggan',
                    'Jadwal Sewa',
                    'Status',
                    'Total',
                    '',
                  ].map((heading, index) => (
                    <p
                      key={`${heading}-${index}`}
                      className="text-[9px] font-semibold uppercase tracking-wider text-black/40"
                    >
                      {heading}
                    </p>
                  ))}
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
                <Search size={22} className="mx-auto text-black/25" />

                <h3 className="mt-3 text-sm font-semibold">
                  Pesanan Tidak Ditemukan
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-black/45">
                  Periksa kembali informasi yang Anda masukkan dan coba
                  lakukan pencarian kembali.
                </p>
              </div>
            )}
          </section>
        )}

        {/* Tampilan awal */}
        {!hasSearched && !loading && (
          <div className="mt-10 border-t border-black/10 pt-5">
            <p className="text-[10px] text-black/40 sm:text-xs">
              Informasi pesanan akan ditampilkan setelah Anda melakukan
              pencarian.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-black/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-[10px] text-black/40 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <span>
            © {new Date().getFullYear()} DEROJAH Bike Rental.
          </span>

          <span>Ride Your Way.</span>
        </div>
      </footer>
    </div>
  )
}

export default TrackBooking
