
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
} from 'lucide-react'

import logo from '../../assets/logo hitam.png'

function Booking() {
  const location = useLocation()
  const navigate = useNavigate()

  const booking = location.state

  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [showConfirmation, setShowConfirmation] = useState(false)

  // Jika tidak ada data pemesanan, arahkan kembali ke katalog
  if (!booking?.bike) {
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
    bike,
    date,
    startTime,
    endTime,
    selectedSlots = [],
    totalPrice,
  } = booking

  const dpPercentage = 30
  const dpAmount = Math.ceil(Number(totalPrice) * dpPercentage / 100)
  const remainingPayment = Number(totalPrice) - dpAmount

  const rentalDate = new Date(`${date}T00:00:00`)

  const formattedDate = rentalDate.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const formatPrice = (price) =>
    `Rp${Number(price || 0).toLocaleString('id-ID')}`

  // Membuka pop-up konfirmasi
  const handleSubmit = (event) => {
    event.preventDefault()
    setShowConfirmation(true)
  }

  // Menyimpan data dan melanjutkan ke pembayaran
  const handleConfirmBooking = () => {
    const bookingCode = `DRJ-${Date.now().toString().slice(-6)}`

    const confirmedBooking = {
      ...booking,

      bookingCode,

      customerName,
      customerPhone,
      phoneNumber: customerPhone,
      customerEmail,
      email: customerEmail,
      notes,

      customer: {
        name: customerName,
        phone: customerPhone,
        email: customerEmail,
        notes,
      },

      dpPercentage,
      dpAmount,
      remainingPayment,

      bookingStatus: 'Menunggu Pembayaran',
      paymentStatus: 'Belum Dibayar',
      createdAt: new Date().toISOString(),
    }

    // Penyimpanan sementara di browser
    try {
      const savedBookings = JSON.parse(
        localStorage.getItem('derojahBookings') || '[]'
      )

      savedBookings.push(confirmedBooking)

      localStorage.setItem(
        'derojahBookings',
        JSON.stringify(savedBookings)
      )
    } catch (error) {
      console.error('Gagal menyimpan data pemesanan:', error)
    }

    // Lanjut ke halaman pembayaran
    navigate('/payment', {
      state: confirmedBooking,
    })
  }

  return (
    <main className="min-h-screen bg-[#F5F5F5]">

      {/* HEADER */}
      <header className="bg-[#111111] px-6 py-5 text-white lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          {/* LOGO DEROJAH */}
          <Link to="/" className="flex items-center">
            <img
              src={logo}
              alt="DEROJAH"
              className="h-10 w-auto object-contain brightness-0 invert"
            />
          </Link>

          <Link
            to={`/bikes/${bike.slug}`}
            state={booking}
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
            Konfirmasi Pemesanan<span className="text-[#999999]">.</span>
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
                  Nama Lengkap <span className="text-[#777777]">*</span>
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
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="Masukkan nama lengkap"
                    required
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
                  Nomor Telepon <span className="text-[#777777]">*</span>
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
                    onChange={(event) => setCustomerPhone(event.target.value)}
                    placeholder="Contoh: 081234567890"
                    required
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
                    onChange={(event) => setCustomerEmail(event.target.value)}
                    placeholder="Masukkan alamat email"
                    className="w-full rounded-lg border border-[#DDDDDD] bg-white py-3.5 pl-11 pr-4 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                  />
                </div>
              </div>

              {/* CATATAN */}
              <div>
                <label
                  htmlFor="notes"
                  className="mb-2 block text-sm font-semibold text-[#222222]"
                >
                  Catatan Tambahan

                  <span className="ml-2 text-xs font-normal text-[#888888]">
                    (Opsional)
                  </span>
                </label>

                <textarea
                  id="notes"
                  rows={3}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Tambahkan informasi jika diperlukan..."
                  className="w-full resize-none rounded-lg border border-[#DDDDDD] bg-white px-4 py-3 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                />
              </div>

              {/* TOMBOL LANJUTKAN */}
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#111111] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#333333]"
              >
                Lanjutkan ke Pembayaran
                <ArrowRight size={18} />
              </button>

              <p className="text-center text-xs text-[#888888]">
                Pastikan informasi yang kamu masukkan sudah benar sebelum melanjutkan.
              </p>

            </form>
          </section>

          {/* RINGKASAN PEMESANAN */}
          <aside className="lg:sticky lg:top-8">

            <div className="rounded-xl border border-[#DDDDDD] bg-white p-5 sm:p-6">

              <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-5">
                <h2 className="text-xl font-bold text-[#111111]">
                  Ringkasan Pemesanan
                </h2>

                <span className="rounded-full bg-[#F0F0F0] px-3 py-1 text-[10px] font-bold tracking-wider text-[#444444]">
                  PERIKSA
                </span>
              </div>

              {/* INFORMASI SEPEDA */}
              <div className="flex gap-4 py-5">
                <img
                  src={bike.image}
                  alt={bike.name}
                  className="h-24 w-28 rounded-lg bg-[#EEEEEE] object-cover"
                />

                <div className="flex flex-1 flex-col justify-center">
                  <p className="text-[10px] font-bold tracking-widest text-[#777777]">
                    {bike.category}
                  </p>

                  <h3 className="mt-1 text-lg font-bold text-[#111111]">
                    {bike.name}
                  </h3>

                  <p className="mt-1 text-xs text-[#888888]">
                    {formatPrice(bike.price)} / jam
                  </p>
                </div>
              </div>

              <div className="space-y-4 border-t border-[#EEEEEE] py-5">

                <div className="flex gap-3">
                  <CalendarDays size={18} className="mt-0.5 text-[#555555]" />

                  <div>
                    <p className="text-xs text-[#888888]">
                      Tanggal Penyewaan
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
                      {selectedSlots.length} jam dipilih
                    </p>
                  </div>
                </div>

              </div>

              {/* RINCIAN BIAYA */}
              <div className="border-t border-[#EEEEEE] pt-5">
                <h3 className="mb-4 text-sm font-bold text-[#111111]">
                  Rincian Pembayaran
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#888888]">
                      Harga Sewa
                    </span>

                    <span className="font-semibold text-[#222222]">
                      {formatPrice(bike.price)} × {selectedSlots.length}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-[#888888]">
                      Total Biaya Sewa
                    </span>

                    <span className="font-semibold text-[#222222]">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 border-t border-dashed border-[#DDDDDD] pt-5">
                  <div className="flex justify-between gap-3">
                    <span className="text-sm text-[#888888]">
                      Uang Muka ({dpPercentage}%)
                    </span>

                    <span className="text-sm font-bold text-[#111111]">
                      {formatPrice(dpAmount)}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between gap-3">
                    <span className="text-sm text-[#888888]">
                      Sisa Pembayaran
                    </span>

                    <span className="text-sm font-semibold text-[#222222]">
                      {formatPrice(remainingPayment)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 rounded-lg bg-[#111111] p-4 text-white">
                  <p className="text-xs text-white/60">
                    Bayar Sekarang (Uang Muka {dpPercentage}%)
                  </p>

                  <p className="mt-1 text-2xl font-bold text-white">
                    {formatPrice(dpAmount)}
                  </p>
                </div>

              </div>

              <div className="mt-5 flex gap-3 rounded-lg bg-[#F0F0F0] p-3">
                <ShieldCheck size={19} className="shrink-0 text-[#444444]" />

                <p className="text-xs leading-5 text-[#666666]">
                  Periksa kembali detail pemesanan sebelum melanjutkan ke pembayaran.
                </p>
              </div>

            </div>
          </aside>

        </div>
      </div>

      {/* POP-UP KONFIRMASI PEMESANAN */}
      {showConfirmation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm"
          onClick={() => setShowConfirmation(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >

            {/* TOMBOL TUTUP */}
            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-[#F0F0F0] text-[#555555] transition hover:bg-[#E0E0E0]"
              aria-label="Tutup konfirmasi"
            >
              <X size={18} />
            </button>

            {/* IKON KONFIRMASI */}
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
              Pastikan seluruh informasi berikut sudah benar sebelum melanjutkan ke pembayaran.
            </p>

            {/* RINGKASAN */}
            <div className="mt-6 rounded-xl border border-[#E5E5E5] p-4">

              <div className="flex items-center gap-3 border-b border-[#EEEEEE] pb-4">
                <img
                  src={bike.image}
                  alt={bike.name}
                  className="h-16 w-20 rounded-lg bg-[#EEEEEE] object-cover"
                />

                <div className="min-w-0">
                  <p className="text-[10px] font-bold tracking-wider text-[#888888]">
                    {bike.category}
                  </p>

                  <h3 className="mt-1 font-bold text-[#111111]">
                    {bike.name}
                  </h3>

                  <p className="mt-1 text-xs text-[#777777]">
                    {formatPrice(bike.price)} / jam
                  </p>
                </div>
              </div>

              <div className="space-y-3 border-b border-[#EEEEEE] py-4 text-sm">

                <div className="flex items-start justify-between gap-3">
                  <span className="text-[#888888]">Tanggal</span>
                  <span className="text-right font-semibold text-[#222222]">
                    {formattedDate}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <span className="text-[#888888]">Jam penyewaan</span>
                  <span className="text-right font-semibold text-[#222222]">
                    {startTime} – {endTime}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <span className="text-[#888888]">Durasi</span>
                  <span className="font-semibold text-[#222222]">
                    {selectedSlots.length} jam
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <span className="text-[#888888]">Nama pelanggan</span>
                  <span className="max-w-[60%] text-right font-semibold text-[#222222]">
                    {customerName}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <span className="text-[#888888]">Nomor telepon</span>
                  <span className="text-right font-semibold text-[#222222]">
                    {customerPhone}
                  </span>
                </div>

                {customerEmail && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[#888888]">Email</span>
                    <span className="max-w-[60%] break-all text-right font-semibold text-[#222222]">
                      {customerEmail}
                    </span>
                  </div>
                )}

              </div>

              {/* TOTAL PEMBAYARAN */}
              <div className="space-y-3 pt-4 text-sm">

                <div className="flex justify-between gap-3">
                  <span className="text-[#777777]">Total biaya sewa</span>
                  <span className="font-semibold text-[#222222]">
                    {formatPrice(totalPrice)}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#777777]">
                    Uang muka ({dpPercentage}%)
                  </span>
                  <span className="font-bold text-[#111111]">
                    {formatPrice(dpAmount)}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#777777]">Sisa pembayaran</span>
                  <span className="font-semibold text-[#222222]">
                    {formatPrice(remainingPayment)}
                  </span>
                </div>

              </div>

              <div className="mt-4 rounded-lg bg-[#111111] p-4 text-white">
                <p className="text-xs text-white/60">
                  Pembayaran awal yang harus dilakukan
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {formatPrice(dpAmount)}
                </p>
              </div>

            </div>

            {/* INFORMASI */}
            <div className="mt-4 flex gap-3 rounded-lg bg-[#F2F2F2] p-3">
              <ShieldCheck size={19} className="shrink-0 text-[#444444]" />

              <p className="text-xs leading-5 text-[#666666]">
                Setelah dikonfirmasi, kamu akan diarahkan ke halaman pembayaran untuk membayar uang muka sebesar 30% melalui QRIS.
              </p>
            </div>

            {/* TOMBOL AKSI */}
            <div className="mt-6 space-y-3">

              <button
                type="button"
                onClick={handleConfirmBooking}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#333333]"
              >
                Ya, Konfirmasi Pesanan
                <ArrowRight size={18} />
              </button>

              <button
                type="button"
                onClick={() => setShowConfirmation(false)}
                className="w-full rounded-full border border-[#DDDDDD] px-6 py-3.5 text-sm font-bold text-[#333333] transition hover:bg-[#F5F5F5]"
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
