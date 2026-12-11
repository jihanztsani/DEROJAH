
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  CalendarDays,
  Clock3,
  UserRound,
  Phone,
  Mail,
  ShieldCheck,
  X,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'
import logo from '../../assets/logo hitam.png'

const formatPrice = (price) =>
  `Rp${Number(price || 0).toLocaleString('id-ID')}`

const formatDuration = (hours) =>
  Number(hours) === 24 ? '1 Hari' : `${hours} Jam`

const getEndDateTime = (date, startTime, durationHours) => {
  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute] = startTime.split(':').map(Number)

  const endDate = new Date(
    year,
    month - 1,
    day,
    hour,
    minute,
  )

  endDate.setHours(endDate.getHours() + Number(durationHours))

  return endDate
}

const formatDate = (date) =>
  date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

const formatTime = (date) =>
  `${String(date.getHours()).padStart(2, '0')}:${String(
    date.getMinutes(),
  ).padStart(2, '0')}`

function Booking() {
  const location = useLocation()
  const navigate = useNavigate()

  const booking = location.state

  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')

  const [showConfirmation, setShowConfirmation] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const items = booking?.items || []

  const isValidBooking =
    booking &&
    Array.isArray(items) &&
    items.length > 0 &&
    booking.date &&
    booking.startTime &&
    Number(booking.durationHours) > 0 &&
    items.every(
      (item) =>
        item.bike_id &&
        Number(item.quantity) > 0,
    )

  if (!isValidBooking) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F5F5F5] px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E5E5E5] text-[#333333]">
          <Bike size={30} />
        </div>

        <h1 className="mt-5 text-3xl font-bold text-[#111111]">
          Data Pemesanan Tidak Ditemukan
        </h1>

        <p className="mt-3 text-sm text-[#777777]">
          Silakan pilih sepeda dan jadwal penyewaan terlebih dahulu.
        </p>

        <Link
          to="/bikes"
          className="mt-6 rounded-full bg-[#111111] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#333333]"
        >
          Lihat Pilihan Sepeda
        </Link>
      </main>
    )
  }

  const {
    date,
    startTime,
    durationHours,
    dayType,
  } = booking

  const endDateTime = getEndDateTime(
    date,
    startTime,
    durationHours,
  )

  const formattedDate = new Date(
    `${date}T00:00:00`,
  ).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const formattedEndDate = formatDate(endDateTime)

  const endTime = formatTime(endDateTime)

  const totalQuantity = items.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0,
  )

  // unit_price sekarang adalah tarif untuk satu unit
  // berdasarkan durasi yang dipilih, bukan harga per jam.
  const estimatedTotal = items.reduce(
    (total, item) =>
      total +
      Number(item.unit_price || 0) *
      Number(item.quantity || 0),
    0,
  )

  const estimatedDp = Math.ceil(estimatedTotal * 0.5)
  const estimatedRemaining = estimatedTotal - estimatedDp

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitError('')

    if (!customerName.trim()) {
      setSubmitError('Nama pelanggan wajib diisi.')
      return
    }

    if (!customerPhone.trim()) {
      setSubmitError('Nomor telepon wajib diisi.')
      return
    }

    if (!/^[0-9+()\-\s]{8,20}$/.test(customerPhone.trim())) {
      setSubmitError('Format nomor telepon tidak valid.')
      return
    }

    if (items.length === 0) {
      setSubmitError('Keranjang sepeda masih kosong.')
      return
    }

    setShowConfirmation(true)
  }

  // Membuat transaksi asli melalui Supabase.
  const handleConfirmBooking = async () => {
    if (submitting) return

    setSubmitting(true)
    setSubmitError('')

    try {
      const rpcItems = items.map((item) => ({
        bike_id: item.bike_id,
        quantity: Number(item.quantity),
      }))

      const { data, error } = await supabase.rpc(
        'create_booking',
        {
          p_customer_name: customerName.trim(),
          p_customer_phone: customerPhone.trim(),
          p_customer_email: customerEmail.trim() || null,
          p_rental_date: date,
          p_start_time: startTime,
          p_duration_hours: Number(durationHours),
          p_items: rpcItems,
        },
      )

      if (error) {
        throw error
      }

      if (!data || data.success !== true) {
        throw new Error(
          data?.message || 'Pesanan tidak berhasil dibuat.',
        )
      }

      const databaseTotal = Number(data.total_price)
      const databaseDp = Number(data.dp_amount)
      const databaseRemaining = Number(data.remaining_payment)

      if (
        !Number.isFinite(databaseTotal) ||
        !Number.isFinite(databaseDp) ||
        !Number.isFinite(databaseRemaining)
      ) {
        throw new Error(
          'Database mengembalikan rincian pembayaran yang tidak valid.',
        )
      }

      // Semua kategori menggunakan tarif yang sama.
      // Ambil harga per unit berdasarkan total transaksi database.
      const databaseUnitPrice =
        totalQuantity > 0
          ? databaseTotal / totalQuantity
          : 0

      const confirmedItems = items.map((item) => ({
        bike_id: item.bike_id,
        slug: item.slug,
        name: item.name,
        quantity: Number(item.quantity),
        unit_price: databaseUnitPrice,
        subtotal:
          databaseUnitPrice * Number(item.quantity),
      }))

      // Nilai pembayaran final sepenuhnya berasal dari database.
      const confirmedBooking = {
        bookingId: data.booking_id,
        bookingCode: data.booking_code,

        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),

        date,
        startTime,
        endTime,
        endDate: endDateTime.toISOString().slice(0, 10),
        durationHours: Number(durationHours),
        dayType,

        items: confirmedItems,

        totalPrice: databaseTotal,
        dpAmount: databaseDp,
        remainingPayment: databaseRemaining,

        dpPercentage: 50,
        bookingStatus: 'pending',
        paymentStatus: 'pending',
      }

      navigate('/payment', {
        replace: true,
        state: confirmedBooking,
      })
    } catch (error) {
      console.error('Gagal membuat pemesanan:', error)

      setSubmitError(
        error.message ||
        'Terjadi kesalahan saat membuat pemesanan. Silakan coba kembali.',
      )

      setShowConfirmation(false)
    } finally {
      setSubmitting(false)
    }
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
            to={`/bikes/${items[0].slug}`}
            className="flex items-center gap-2 text-sm text-white/70 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Kembali ke Jadwal
          </Link>
        </div>
      </header>

      {/* KONTEN */}
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10 lg:py-14">

        <div className="mb-9">
          <p className="text-xs font-bold tracking-[0.2em] text-[#777777]">
            PEMESANAN
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Konfirmasi Pemesanan
            <span className="text-[#999999]">.</span>
          </h1>

          <p className="mt-3 text-sm text-[#888888]">
            Periksa detail penyewaan dan lengkapi informasi dirimu.
          </p>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">

          {/* FORMULIR PELANGGAN */}
          <section>
            <div className="flex items-center gap-3 border-b border-[#DDDDDD] pb-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5E5E5] text-[#333333]">
                <UserRound size={19} />
              </span>

              <div>
                <h2 className="text-xl font-bold text-[#111111]">
                  Informasi Pelanggan
                </h2>

                <p className="mt-1 text-xs text-[#888888]">
                  Masukkan informasi kontak kamu.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">

              {/* NAMA */}
              <div>
                <label
                  htmlFor="customerName"
                  className="mb-2 block text-sm font-semibold text-[#222222]"
                >
                  Nama Lengkap *
                </label>

                <div className="relative">
                  <UserRound
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#888888]"
                  />

                  <input
                    id="customerName"
                    type="text"
                    value={customerName}
                    onChange={(event) =>
                      setCustomerName(event.target.value)
                    }
                    placeholder="Masukkan nama lengkap"
                    required
                    maxLength={150}
                    className="w-full rounded-lg border border-[#DDDDDD] bg-white py-3.5 pl-11 pr-4 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                  />
                </div>
              </div>

              {/* NOMOR TELEPON */}
              <div>
                <label
                  htmlFor="customerPhone"
                  className="mb-2 block text-sm font-semibold text-[#222222]"
                >
                  Nomor Telepon *
                </label>

                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#888888]"
                  />

                  <input
                    id="customerPhone"
                    type="tel"
                    value={customerPhone}
                    onChange={(event) =>
                      setCustomerPhone(event.target.value)
                    }
                    placeholder="Contoh: 081234567890"
                    required
                    maxLength={20}
                    className="w-full rounded-lg border border-[#DDDDDD] bg-white py-3.5 pl-11 pr-4 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                  />
                </div>

                <p className="mt-2 text-xs text-[#888888]">
                  Pastikan nomor telepon kamu masih aktif.
                </p>
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="customerEmail"
                  className="mb-2 block text-sm font-semibold text-[#222222]"
                >
                  Alamat Email
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#888888]"
                  />

                  <input
                    id="customerEmail"
                    type="email"
                    value={customerEmail}
                    onChange={(event) =>
                      setCustomerEmail(event.target.value)
                    }
                    placeholder="Masukkan alamat email"
                    maxLength={254}
                    className="w-full rounded-lg border border-[#DDDDDD] bg-white py-3.5 pl-11 pr-4 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                  />
                </div>
              </div>

              {submitError && (
                <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#111111] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#333333]"
              >
                Periksa Pemesanan
                <ArrowRight size={18} />
              </button>

              <p className="text-center text-xs text-[#888888]">
                Pastikan informasi yang kamu masukkan sudah benar.
              </p>
            </form>
          </section>

          {/* RINGKASAN */}
          <aside className="lg:sticky lg:top-8">
            <div className="rounded-xl border border-[#DDDDDD] bg-white p-5 sm:p-6">

              <div className="border-b border-[#EEEEEE] pb-5">
                <h2 className="text-xl font-bold text-[#111111]">
                  Ringkasan Pemesanan
                </h2>
              </div>

              {/* DAFTAR SEPEDA */}
              <div className="space-y-4 py-5">
                {items.map((item) => (
                  <div
                    key={item.bike_id}
                    className="flex items-start justify-between gap-3"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-[#111111]">
                        {item.name}
                      </h3>

                      <p className="mt-1 text-xs text-[#888888]">
                        {item.quantity} unit × {formatDuration(durationHours)}
                      </p>

                      <p className="mt-1 text-xs text-[#888888]">
                        {formatPrice(item.unit_price)} / unit
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-semibold text-[#222222]">
                      {formatPrice(
                        Number(item.unit_price) *
                        Number(item.quantity),
                      )}
                    </p>
                  </div>
                ))}
              </div>

              {/* JADWAL */}
              <div className="space-y-4 border-t border-[#EEEEEE] py-5">
                <div className="flex gap-3">
                  <CalendarDays size={18} className="mt-0.5 text-[#555555]" />

                  <div>
                    <p className="text-xs text-[#888888]">
                      Tanggal Mulai
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#222222]">
                      {formattedDate}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Clock3 size={18} className="mt-0.5 text-[#555555]" />

                  <div>
                    <p className="text-xs text-[#888888]">
                      Waktu Penyewaan
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#222222]">
                      {startTime} – {endTime}
                    </p>

                    <p className="mt-1 text-xs text-[#888888]">
                      {formatDuration(durationHours)} · {totalQuantity} unit sepeda
                    </p>
                  </div>
                </div>

                {endDateTime.toDateString() !==
                  new Date(`${date}T00:00:00`).toDateString() && (
                  <div className="flex gap-3">
                    <CalendarDays size={18} className="mt-0.5 text-[#555555]" />

                    <div>
                      <p className="text-xs text-[#888888]">
                        Tanggal Selesai
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#222222]">
                        {formattedEndDate}
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-xs text-[#888888]">
                    Jenis Tarif
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[#222222]">
                    {dayType === 'weekend' ? 'Weekend' : 'Weekday'}
                  </p>
                </div>
              </div>

              {/* RINCIAN BIAYA */}
              <div className="border-t border-[#EEEEEE] pt-5">
                <h3 className="mb-4 text-sm font-bold text-[#111111]">
                  Rincian Pembayaran
                </h3>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-[#888888]">
                    Total Biaya Sewa
                  </span>

                  <span className="font-semibold text-[#222222]">
                    {formatPrice(estimatedTotal)}
                  </span>
                </div>

                <div className="mt-5 border-t border-dashed border-[#DDDDDD] pt-5">
                  <div className="flex justify-between gap-3">
                    <span className="text-sm text-[#888888]">
                      Uang Muka (50%)
                    </span>

                    <span className="text-sm font-bold text-[#111111]">
                      {formatPrice(estimatedDp)}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between gap-3">
                    <span className="text-sm text-[#888888]">
                      Perkiraan Sisa Pembayaran
                    </span>

                    <span className="text-sm font-semibold text-[#222222]">
                      {formatPrice(estimatedRemaining)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 rounded-lg bg-[#111111] p-4 text-white">
                  <p className="text-xs text-white/60">
                    Perkiraan DP 50%
                  </p>

                  <p className="mt-1 text-2xl font-bold text-white">
                    {formatPrice(estimatedDp)}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex gap-3 rounded-lg bg-[#F0F0F0] p-3">
                <ShieldCheck size={19} className="shrink-0 text-[#444444]" />

                <p className="text-xs leading-5 text-[#666666]">
                  Harga dan ketersediaan akhir akan divalidasi kembali oleh database saat pesanan dibuat.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* POP-UP KONFIRMASI */}
      {showConfirmation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm"
          onClick={() => {
            if (!submitting) setShowConfirmation(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              disabled={submitting}
              onClick={() => setShowConfirmation(false)}
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-[#F0F0F0] text-[#555555] transition hover:bg-[#E0E0E0] disabled:opacity-40"
              aria-label="Tutup konfirmasi"
            >
              <X size={18} />
            </button>

            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F0F0F0] text-[#111111]">
              <CheckCircle2 size={30} />
            </div>

            <p className="mt-5 text-[10px] font-bold tracking-[0.2em] text-[#777777]">
              SATU LANGKAH LAGI
            </p>

            <h2
              id="confirmation-title"
              className="mt-2 text-2xl font-bold text-[#111111]"
            >
              Konfirmasi Pesanan
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#777777]">
              Pastikan informasi pelanggan, sepeda, dan jadwal sudah benar.
            </p>

            <div className="mt-6 rounded-xl border border-[#E5E5E5] p-4">
              <div className="space-y-3 border-b border-[#EEEEEE] pb-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[#888888]">Tanggal mulai</span>
                  <span className="text-right font-semibold text-[#222222]">
                    {formattedDate}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#888888]">Waktu</span>
                  <span className="font-semibold text-[#222222]">
                    {startTime} – {endTime}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#888888]">Durasi</span>
                  <span className="font-semibold text-[#222222]">
                    {formatDuration(durationHours)}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#888888]">Jumlah sepeda</span>
                  <span className="font-semibold text-[#222222]">
                    {totalQuantity} unit
                  </span>
                </div>
              </div>

              <div className="space-y-3 border-b border-[#EEEEEE] py-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[#888888]">Nama pelanggan</span>
                  <span className="max-w-[60%] text-right font-semibold text-[#222222]">
                    {customerName}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#888888]">Nomor telepon</span>
                  <span className="text-right font-semibold text-[#222222]">
                    {customerPhone}
                  </span>
                </div>

                {customerEmail && (
                  <div className="flex justify-between gap-3">
                    <span className="text-[#888888]">Email</span>
                    <span className="max-w-[60%] break-all text-right font-semibold text-[#222222]">
                      {customerEmail}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[#777777]">Perkiraan total</span>
                  <span className="font-semibold text-[#222222]">
                    {formatPrice(estimatedTotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#777777]">Perkiraan DP 50%</span>
                  <span className="font-bold text-[#111111]">
                    {formatPrice(estimatedDp)}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-[#111111] p-4 text-white">
                <p className="text-xs text-white/60">
                  Perkiraan DP
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {formatPrice(estimatedDp)}
                </p>
              </div>
            </div>

            <div className="mt-4 flex gap-3 rounded-lg bg-[#F2F2F2] p-3">
              <ShieldCheck size={19} className="shrink-0 text-[#444444]" />

              <p className="text-xs leading-5 text-[#666666]">
                Setelah dikonfirmasi, pesanan akan disimpan ke database dengan status menunggu pembayaran. Silakan lanjutkan pembayaran DP melalui halaman berikutnya.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmBooking}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Menyimpan Pesanan...
                  </>
                ) : (
                  <>
                    Ya, Konfirmasi Pesanan
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirmation(false)}
                className="w-full rounded-full border border-[#DDDDDD] px-6 py-3.5 text-sm font-bold text-[#333333] transition hover:bg-[#F5F5F5] disabled:opacity-40"
              >
                Periksa Kembali
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default Booking
