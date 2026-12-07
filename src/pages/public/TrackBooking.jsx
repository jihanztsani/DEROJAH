
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Bike,
  CalendarDays,
  Clock3,
  Search,
  UserRound,
  Phone,
  CreditCard,
  CheckCircle2,
  Clock4,
  AlertCircle,
  PackageCheck,
  RefreshCw,
} from 'lucide-react'

import logo from '../../assets/logo hitam.png'

function TrackBooking() {
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState([])
  const [hasSearched, setHasSearched] = useState(false)

  const formatRupiah = (amount) =>
    `Rp${Number(amount || 0).toLocaleString('id-ID')}`

  const formatDate = (date) => {
    if (!date) return '-'

    const parsedDate = new Date(`${date}T00:00:00`)

    if (Number.isNaN(parsedDate.getTime())) {
      return date
    }

    return parsedDate.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  // PENCARIAN PESANAN
  const handleSearch = (event) => {
    event.preventDefault()

    const query = searchQuery.trim().toLowerCase()

    if (!query) {
      setResults([])
      setHasSearched(false)
      return
    }

    try {
      const savedBookings = JSON.parse(
        localStorage.getItem('derojahBookings') || '[]'
      )

      const normalizedQuery = query.replace(/\D/g, '')

      const matchedBookings = savedBookings.filter((booking) => {
        const name = (
          booking.customerName ||
          booking.customer?.name ||
          ''
        ).trim().toLowerCase()

        const phone = (
          booking.customerPhone ||
          booking.phoneNumber ||
          booking.customer?.phone ||
          ''
        ).replace(/\D/g, '')

        const bookingCode = (
          booking.bookingCode ||
          booking.bookingId ||
          ''
        ).trim().toLowerCase()

        const nameMatches = name === query
        const codeMatches = bookingCode === query

        const phoneMatches =
          normalizedQuery.length >= 8 &&
          phone === normalizedQuery

        return nameMatches || codeMatches || phoneMatches
      })

      setResults(
        matchedBookings.sort(
          (a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        )
      )

      setHasSearched(true)
    } catch (error) {
      console.error('Gagal membaca data pesanan:', error)
      setResults([])
      setHasSearched(true)
    }
  }

  // STATUS PESANAN
  const getStatus = (booking) => {
    const bookingStatus = booking.bookingStatus || ''
    const paymentStatus = booking.paymentStatus || ''

    if (
      bookingStatus === 'Dibatalkan' ||
      bookingStatus === 'Pesanan Dibatalkan'
    ) {
      return {
        label: 'Pesanan Dibatalkan',
        description: 'Pesanan ini telah dibatalkan.',
        color: 'bg-red-50 text-red-700 border-red-200',
        icon: AlertCircle,
      }
    }

    if (
      bookingStatus === 'Selesai' ||
      bookingStatus === 'Pesanan Selesai'
    ) {
      return {
        label: 'Pesanan Selesai',
        description: 'Masa penyewaan telah selesai.',
        color: 'bg-gray-100 text-gray-700 border-gray-200',
        icon: PackageCheck,
      }
    }

    if (
      paymentStatus === 'Pembayaran Dikonfirmasi' ||
      bookingStatus === 'Pesanan Dikonfirmasi'
    ) {
      return {
        label: 'Pesanan Dikonfirmasi',
        description: 'Pembayaran telah diverifikasi oleh admin.',
        color: 'bg-green-50 text-green-700 border-green-200',
        icon: CheckCircle2,
      }
    }

    if (
      paymentStatus === 'Menunggu Verifikasi' ||
      bookingStatus === 'Menunggu Verifikasi Admin'
    ) {
      return {
        label: 'Menunggu Verifikasi Admin',
        description: 'Bukti pembayaran sedang diperiksa oleh admin.',
        color: 'bg-amber-50 text-amber-700 border-amber-200',
        icon: Clock4,
      }
    }

    return {
      label: 'Menunggu Pembayaran',
      description: 'Silakan selesaikan pembayaran uang muka (DP).',
      color: 'bg-gray-100 text-gray-700 border-gray-200',
      icon: CreditCard,
    }
  }

  // RESET PENCARIAN
  const handleReset = () => {
    setSearchQuery('')
    setResults([])
    setHasSearched(false)
  }

  return (
    <main className="min-h-screen bg-[#F5F5F5]">

      {/* HEADER */}
      <header className="bg-[#111111] px-6 py-5 text-white lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <Link to="/" className="flex items-center">
            <img
              src={logo}
              alt="DEROJAH"
              className="h-10 w-auto object-contain brightness-0 invert"
            />
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-white/70 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Kembali ke Beranda
          </Link>

        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 pb-20 pt-10 lg:px-10 lg:pt-14">

        {/* JUDUL HALAMAN */}
        <div className="mb-10">

          <p className="mb-3 text-xs font-bold tracking-[0.3em] text-[#888888]">
            LAYANAN PELANGGAN DEROJAH
          </p>

          <h1 className="text-4xl font-bold leading-tight tracking-tight text-[#111111] sm:text-5xl">
            LACAK
            <br />
            <span className="text-[#999999]">
              PESANANMU.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-[#777777]">
            Periksa informasi dan status pemesanan sepeda DEROJAH
            menggunakan kode booking, nama lengkap, atau nomor
            telepon yang digunakan saat melakukan pemesanan.
          </p>
        </div>

        {/* FORM PENCARIAN */}
        <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">

          <div className="mb-5">
            <h2 className="text-lg font-bold text-[#111111]">
              Cari Pesanan
            </h2>

            <p className="mt-1 text-sm text-[#888888]">
              Masukkan kode booking, nama lengkap, atau nomor telepon.
            </p>
          </div>

          <form onSubmit={handleSearch}>
            <div className="flex flex-col gap-3 sm:flex-row">

              <div className="relative flex-1">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999999]"
                />

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  placeholder="Kode booking, nama, atau nomor telepon..."
                  className="w-full rounded-full border border-[#DDDDDD] bg-[#FAFAFA] py-4 pl-12 pr-5 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111]"
                />
              </div>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-full bg-[#111111] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#333333]"
              >
                <Search size={17} />
                Cari Pesanan
              </button>

            </div>
          </form>

          <div className="mt-5 flex items-start gap-2">
            <AlertCircle
              size={16}
              className="mt-0.5 shrink-0 text-[#999999]"
            />

            <p className="text-xs leading-5 text-[#999999]">
              Gunakan informasi yang sama seperti saat mengisi
              formulir pemesanan.
            </p>
          </div>

        </section>

        {/* HASIL PENCARIAN */}
        {hasSearched && (
          <section className="mt-10">

            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

              <div>
                <p className="text-xs font-bold tracking-[0.2em] text-[#999999]">
                  HASIL PENCARIAN
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#111111]">
                  {results.length > 0
                    ? `${results.length} Pesanan Ditemukan`
                    : 'Pesanan Tidak Ditemukan'}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#777777] transition hover:text-[#111111]"
              >
                <RefreshCw size={15} />
                Reset Pencarian
              </button>

            </div>

            {results.length === 0 ? (

              /* PESANAN TIDAK DITEMUKAN */
              <div className="rounded-xl border border-[#E5E5E5] bg-white px-6 py-14 text-center">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0F0F0]">
                  <Search size={28} className="text-[#777777]" />
                </div>

                <h3 className="mt-5 text-lg font-bold text-[#111111]">
                  Data Pesanan Tidak Ditemukan
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#888888]">
                  Pastikan kode booking, nama, atau nomor telepon
                  yang kamu masukkan sudah sesuai dengan data pemesanan.
                </p>

                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-6 rounded-full bg-[#111111] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#333333]"
                >
                  Coba Lagi
                </button>

              </div>

            ) : (

              /* DAFTAR PESANAN */
              <div className="space-y-6">

                {results.map((booking, index) => {
                  const status = getStatus(booking)
                  const StatusIcon = status.icon

                  const bike = booking.bike || {}

                  const bikeName =
                    bike.name ||
                    booking.bikeName ||
                    'Sepeda DEROJAH'

                  const customerName =
                    booking.customerName ||
                    booking.customer?.name ||
                    '-'

                  const customerPhone =
                    booking.customerPhone ||
                    booking.phoneNumber ||
                    booking.customer?.phone ||
                    '-'

                  const slots = Array.isArray(booking.selectedSlots)
                    ? booking.selectedSlots
                    : Array.isArray(booking.hours)
                      ? booking.hours
                      : []

                  const totalHours =
                    slots.length ||
                    Number(booking.totalHours || booking.duration || 0)

                  const totalPrice = Number(
                    booking.totalPrice ??
                    booking.total ??
                    0
                  )

                  const dpAmount = Number(
                    booking.dpAmount ??
                    Math.ceil(totalPrice * 0.3)
                  )

                  const remainingPayment = Number(
                    booking.remainingPayment ??
                    totalPrice - dpAmount
                  )

                  return (
                    <article
                      key={booking.bookingCode || booking.bookingId || index}
                      className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white"
                    >

                      {/* HEADER KODE BOOKING */}
                      <div className="flex flex-col justify-between gap-4 border-b border-[#EEEEEE] p-6 sm:flex-row sm:items-center sm:px-8">

                        <div>
                          <p className="text-xs font-bold tracking-widest text-[#999999]">
                            KODE BOOKING
                          </p>

                          <h3 className="mt-2 text-xl font-bold text-[#111111]">
                            {booking.bookingCode ||
                              booking.bookingId ||
                              'Tidak tersedia'}
                          </h3>
                        </div>

                        <div
                          className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold ${status.color}`}
                        >
                          <StatusIcon size={15} />
                          {status.label}
                        </div>

                      </div>

                      <div className="p-6 sm:p-8">

                        {/* STATUS PESANAN */}
                        <div className="mb-7 rounded-lg bg-[#F5F5F5] p-4">

                          <div className="flex items-start gap-3">
                            <StatusIcon
                              size={19}
                              className="mt-0.5 shrink-0 text-[#555555]"
                            />

                            <div>
                              <p className="text-sm font-bold text-[#111111]">
                                {status.label}
                              </p>

                              <p className="mt-1 text-xs leading-5 text-[#777777]">
                                {status.description}
                              </p>
                            </div>
                          </div>

                        </div>

                        <div className="grid gap-8 md:grid-cols-2">

                          {/* DETAIL SEPEDA */}
                          <div>

                            <p className="mb-4 text-xs font-bold tracking-widest text-[#999999]">
                              DETAIL PENYEWAAN
                            </p>

                            <div className="flex items-center gap-4">

                              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F0F0F0]">
                                {bike.image ? (
                                  <img
                                    src={bike.image}
                                    alt={bikeName}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <Bike
                                    size={28}
                                    className="text-[#777777]"
                                  />
                                )}
                              </div>

                              <div>
                                <h4 className="font-bold text-[#111111]">
                                  {bikeName}
                                </h4>

                                <p className="mt-1 text-xs text-[#888888]">
                                  {formatRupiah(
                                    bike.price ||
                                    booking.price ||
                                    0
                                  )} / jam
                                </p>
                              </div>

                            </div>

                            <div className="mt-6 space-y-4">

                              <div className="flex items-start gap-3">
                                <CalendarDays
                                  size={17}
                                  className="mt-0.5 text-[#888888]"
                                />

                                <div>
                                  <p className="text-xs text-[#999999]">
                                    Tanggal
                                  </p>

                                  <p className="mt-1 text-sm font-semibold text-[#111111]">
                                    {formatDate(
                                      booking.date ||
                                      booking.rentalDate
                                    )}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-start gap-3">
                                <Clock3
                                  size={17}
                                  className="mt-0.5 text-[#888888]"
                                />

                                <div>
                                  <p className="text-xs text-[#999999]">
                                    Jam Penyewaan
                                  </p>

                                  <p className="mt-1 text-sm font-semibold leading-6 text-[#111111]">
                                    {slots.length > 0
                                      ? slots.join(', ')
                                      : booking.rentalTime || '-'}
                                  </p>

                                  <p className="mt-1 text-xs text-[#999999]">
                                    {totalHours} jam
                                  </p>
                                </div>
                              </div>

                            </div>
                          </div>

                          {/* INFORMASI PELANGGAN */}
                          <div>

                            <p className="mb-4 text-xs font-bold tracking-widest text-[#999999]">
                              INFORMASI PEMESAN
                            </p>

                            <div className="space-y-5">

                              <div className="flex items-start gap-3">
                                <UserRound
                                  size={17}
                                  className="mt-0.5 text-[#888888]"
                                />

                                <div>
                                  <p className="text-xs text-[#999999]">
                                    Nama Lengkap
                                  </p>

                                  <p className="mt-1 text-sm font-semibold text-[#111111]">
                                    {customerName}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-start gap-3">
                                <Phone
                                  size={17}
                                  className="mt-0.5 text-[#888888]"
                                />

                                <div>
                                  <p className="text-xs text-[#999999]">
                                    Nomor Telepon
                                  </p>

                                  <p className="mt-1 text-sm font-semibold text-[#111111]">
                                    {customerPhone}
                                  </p>
                                </div>
                              </div>

                            </div>
                          </div>

                        </div>

                        {/* RINCIAN PEMBAYARAN */}
                        <div className="mt-8 border-t border-[#EEEEEE] pt-6">

                          <p className="mb-5 text-xs font-bold tracking-widest text-[#999999]">
                            RINCIAN PEMBAYARAN
                          </p>

                          <div className="grid gap-4 sm:grid-cols-3">

                            <div className="rounded-lg bg-[#F5F5F5] p-4">
                              <p className="text-xs text-[#888888]">
                                Total Biaya
                              </p>

                              <p className="mt-2 font-bold text-[#111111]">
                                {formatRupiah(totalPrice)}
                              </p>
                            </div>

                            <div className="rounded-lg bg-[#F5F5F5] p-4">
                              <p className="text-xs text-[#888888]">
                                DP {booking.dpPercentage || 30}%
                              </p>

                              <p className="mt-2 font-bold text-[#111111]">
                                {formatRupiah(dpAmount)}
                              </p>
                            </div>

                            <div className="rounded-lg bg-[#F5F5F5] p-4">
                              <p className="text-xs text-[#888888]">
                                Sisa Pembayaran
                              </p>

                              <p className="mt-2 font-bold text-[#111111]">
                                {formatRupiah(remainingPayment)}
                              </p>
                            </div>

                          </div>
                        </div>

                      </div>
                    </article>
                  )
                })}

              </div>
            )}
          </section>
        )}

      </div>
    </main>
  )
}

export default TrackBooking
