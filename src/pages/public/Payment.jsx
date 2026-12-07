
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Bike,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  MessageCircle,
  QrCode,
  ShieldCheck,
} from 'lucide-react'

import logo from '../../assets/logo hitam.png'

function Payment() {
  const location = useLocation()

  const booking =
    location.state?.booking ||
    location.state?.bookingData ||
    location.state ||
    {}

  const bike = booking.bike || {}
  const customer = booking.customer || {}

  const customerName =
    booking.customerName ||
    customer.name ||
    booking.fullName ||
    booking.name ||
    '-'

  const customerPhone =
    booking.customerPhone ||
    booking.phoneNumber ||
    customer.phone ||
    booking.phone ||
    '-'

  const customerEmail =
    booking.customerEmail ||
    booking.email ||
    customer.email ||
    '-'

  const bookingDate =
    booking.date ||
    booking.rentalDate ||
    ''

  const selectedSlots =
    booking.selectedSlots ||
    booking.hours ||
    booking.rentalHours ||
    []

  const slots = Array.isArray(selectedSlots)
    ? selectedSlots
    : []

  const bikeName =
    bike.name ||
    booking.bikeName ||
    'Sepeda Derojah'

  const bikePrice = Number(
    bike.price ||
    booking.price ||
    booking.rentalPrice ||
    0
  )

  const totalHours =
    slots.length ||
    Number(booking.duration || booking.totalHours || 0)

  const totalPrice = Number(
    booking.totalPrice ??
    booking.totalRental ??
    booking.total ??
    bikePrice * totalHours
  )

  const dpPercentage = Number(booking.dpPercentage || 30)

  const dpAmount = Number(
    booking.dpAmount ?? Math.ceil(totalPrice * dpPercentage / 100)
  )

  const remainingAmount = Number(
    booking.remainingPayment ?? totalPrice - dpAmount
  )

  const bookingCode =
    booking.bookingCode ||
    booking.bookingId ||
    'KODE-BOOKING-TIDAK-TERSEDIA'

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

  const rentalTime =
    slots.length > 0
      ? slots.join(', ')
      : booking.rentalTime || '-'

  const whatsappNumber = '6289563606037'

  const whatsappMessage = `
Halo Admin DEROJAH, saya ingin mengonfirmasi pembayaran uang muka (DP) untuk pemesanan sepeda.

*INFORMASI PEMESAN*
Nama: ${customerName}
Nomor Telepon: ${customerPhone}
Email: ${customerEmail}

*DETAIL PEMESANAN*
Kode Booking: ${bookingCode}
Sepeda: ${bikeName}
Tanggal: ${formatDate(bookingDate)}
Jam Penyewaan: ${rentalTime}
Durasi: ${totalHours} jam

*RINCIAN TAGIHAN*
Harga Sewa: ${formatRupiah(bikePrice)} / jam
Total Biaya Sewa: ${formatRupiah(totalPrice)}
Uang Muka (${dpPercentage}%): ${formatRupiah(dpAmount)}
Sisa Pembayaran: ${formatRupiah(remainingAmount)}

*STATUS PEMBAYARAN*
Metode: QRIS
Status: Menunggu Verifikasi Admin

Saya telah melakukan pembayaran DP dan akan melampirkan bukti pembayaran pada pesan ini.

Mohon bantu periksa dan konfirmasi pembayaran saya.

Terima kasih.
  `.trim()

  const whatsappLink =
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`

  const hasBooking = Boolean(
    bike.name &&
    customerName !== '-' &&
    customerPhone !== '-' &&
    bookingCode !== 'KODE-BOOKING-TIDAK-TERSEDIA'
  )

  // Simpan data pesanan agar dapat dicari di halaman Lacak Pesanan.
  useEffect(() => {
    if (!hasBooking) return

    try {
      const savedBookings = JSON.parse(
        localStorage.getItem('derojahBookings') || '[]'
      )

      const existingIndex = savedBookings.findIndex(
        (item) => item.bookingCode === bookingCode
      )

      const existingBooking =
        existingIndex >= 0
          ? savedBookings[existingIndex]
          : {}

      const bookingRecord = {
        ...booking,
        bookingCode,
        customerName,
        customerPhone,
        customerEmail,
        bike,
        date: bookingDate,
        selectedSlots: slots,
        totalHours,
        totalPrice,
        dpAmount,
        remainingPayment: remainingAmount,
        paymentMethod: 'QRIS',

        // Pertahankan status yang sudah tersimpan.
        bookingStatus:
          existingBooking.bookingStatus ||
          booking.bookingStatus ||
          'Menunggu Pembayaran',

        paymentStatus:
          existingBooking.paymentStatus ||
          booking.paymentStatus ||
          'Belum Diverifikasi',

        createdAt:
          existingBooking.createdAt ||
          booking.createdAt ||
          new Date().toISOString(),
      }

      if (existingIndex >= 0) {
        savedBookings[existingIndex] = {
          ...existingBooking,
          ...bookingRecord,
        }
      } else {
        savedBookings.push(bookingRecord)
      }

      localStorage.setItem(
        'derojahBookings',
        JSON.stringify(savedBookings)
      )
    } catch (error) {
      console.error('Gagal menyimpan data pemesanan:', error)
    }
  }, [
    hasBooking,
    bookingCode,
    customerName,
    customerPhone,
    customerEmail,
  ])

  // Mengubah status ketika pelanggan membuka konfirmasi WhatsApp.
  const handleWhatsAppConfirmation = () => {
    try {
      const savedBookings = JSON.parse(
        localStorage.getItem('derojahBookings') || '[]'
      )

      const updatedBookings = savedBookings.map((item) => {
        if (item.bookingCode === bookingCode) {
          return {
            ...item,
            bookingStatus: 'Menunggu Verifikasi Admin',
            paymentStatus: 'Menunggu Verifikasi',
            confirmationStartedAt: new Date().toISOString(),
          }
        }

        return item
      })

      localStorage.setItem(
        'derojahBookings',
        JSON.stringify(updatedBookings)
      )
    } catch (error) {
      console.error('Gagal memperbarui status pemesanan:', error)
    }
  }

  if (!hasBooking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-6 py-20">
        <div className="w-full max-w-md rounded-xl border border-[#E5E5E5] bg-white p-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F0F0F0]">
            <CreditCard size={28} />
          </div>

          <h1 className="text-2xl font-bold text-[#111111]">
            Data Pemesanan Tidak Ditemukan
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#777777]">
            Silakan lakukan pemesanan sepeda terlebih dahulu.
          </p>

          <Link
            to="/bikes"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#111111] px-7 py-3 text-sm font-semibold text-white hover:bg-[#333333]"
          >
            Lihat Daftar Sepeda
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#F5F5F5]">

      {/* HEADER LOGO */}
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
            to="/booking"
            state={booking}
            className="flex items-center gap-2 text-sm text-white/70 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Kembali ke Pemesanan
          </Link>

        </div>
      </header>

      <div className="px-5 pb-20 pt-10 lg:px-10 lg:pt-14">
        <div className="mx-auto max-w-7xl">

          {/* JUDUL HALAMAN */}
          <div className="mb-10">
            <div className="mb-8">
              <p className="text-xs font-bold tracking-[0.3em] text-[#888888]">
                TAHAP PEMBAYARAN
              </p>
            </div>

            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <h1 className="text-4xl font-bold leading-tight tracking-tight text-[#111111] sm:text-5xl">
                  SELESAIKAN
                  <br />
                  <span className="text-[#999999]">
                    PEMBAYARANMU.
                  </span>
                </h1>
              </div>

              <div className="flex items-center gap-2 text-sm text-[#777777]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white">
                  3
                </span>
                Pembayaran uang muka
              </div>
            </div>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">

            {/* KOLOM PEMBAYARAN */}
            <div className="space-y-6">

              <section className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white">
                <div className="border-b border-[#EEEEEE] p-6 sm:p-8">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F0F0F0]">
                      <QrCode size={21} />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-[#111111]">
                        Pembayaran QRIS
                      </h2>
                      <p className="text-sm text-[#888888]">
                        Pindai kode QR untuk membayar uang muka
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-8">
                  <div className="mb-7 rounded-xl bg-[#F5F5F5] p-6 text-center">
                    <p className="text-xs font-bold tracking-[0.2em] text-[#888888]">
                      TOTAL PEMBAYARAN DP
                    </p>

                    <h3 className="mt-3 text-3xl font-bold text-[#111111] sm:text-4xl">
                      {formatRupiah(dpAmount)}
                    </h3>

                    <p className="mt-2 text-xs text-[#888888]">
                      Uang muka sebesar {dpPercentage}% dari total biaya sewa
                    </p>
                  </div>

                  {/* TEMPAT GAMBAR QRIS */}
                  <div className="mx-auto max-w-sm">
                    <div className="rounded-xl border-2 border-dashed border-[#CCCCCC] bg-[#FAFAFA] p-6">
                      <div className="flex aspect-square flex-col items-center justify-center rounded-lg bg-white">
                        <QrCode
                          size={100}
                          strokeWidth={1}
                          className="text-[#111111]"
                        />

                        <p className="mt-5 text-sm font-bold tracking-widest text-[#111111]">
                          QRIS DEROJAH
                        </p>

                        <p className="mt-2 text-center text-xs leading-5 text-[#999999]">
                          Gambar QRIS resmi akan ditampilkan di area ini.
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-center text-xs leading-5 text-[#999999]">
                      Silakan pindai kode QRIS resmi DEROJAH setelah gambar tersedia.
                    </p>
                  </div>

                  {/* PETUNJUK */}
                  <div className="mt-8 rounded-xl bg-[#F5F5F5] p-5">
                    <h3 className="mb-4 text-sm font-bold text-[#111111]">
                      Petunjuk Pembayaran
                    </h3>

                    <div className="space-y-3">
                      {[
                        'Buka aplikasi pembayaran yang mendukung QRIS.',
                        'Pindai kode QRIS DEROJAH.',
                        'Pastikan nominal pembayaran sesuai dengan jumlah DP.',
                        'Selesaikan pembayaran dan simpan bukti transaksi.',
                        'Kirim bukti pembayaran melalui WhatsApp DEROJAH.',
                      ].map((instruction, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111111] text-[10px] font-bold text-white">
                            {index + 1}
                          </span>

                          <p className="text-sm leading-6 text-[#666666]">
                            {instruction}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* KONFIRMASI WHATSAPP */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F0F0F0]">
                    <MessageCircle size={23} />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#111111]">
                      Konfirmasi Pembayaran
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-[#777777]">
                      Kirim detail pemesanan kepada admin DEROJAH.
                      Lampirkan bukti pembayaran sebelum mengirim pesan.
                    </p>
                  </div>
                </div>

                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleWhatsAppConfirmation}
                  className="mt-7 flex w-full items-center justify-center gap-3 rounded-full bg-[#111111] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#333333]"
                >
                  <MessageCircle size={19} />
                  Konfirmasi via WhatsApp
                  <ArrowUpRight size={17} />
                </a>

                <div className="mt-5 flex items-start gap-2">
                  <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#777777]" />

                  <p className="text-xs leading-5 text-[#999999]">
                    Jangan lupa lampirkan foto atau screenshot bukti pembayaran.
                    Status pembayaran akan menunggu verifikasi admin.
                  </p>
                </div>
              </section>

              {/* LACAK PESANAN */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
                <h2 className="text-lg font-bold text-[#111111]">
                  Ingin Memeriksa Pesanan?
                </h2>

                <p className="mt-2 text-sm leading-6 text-[#777777]">
                  Kamu dapat melihat apakah pesanan sudah tercatat dan memeriksa
                  status pemesanan melalui halaman Lacak Pesanan.
                </p>

                <Link
                  to="/track-booking"
                  className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#111111] px-6 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#111111] hover:text-white"
                >
                  Lacak Pesanan Saya
                  <ArrowUpRight size={17} />
                </Link>
              </section>
            </div>

            {/* RINGKASAN PESANAN */}
            <aside className="space-y-6 lg:sticky lg:top-8">

              <section className="rounded-xl border border-[#E5E5E5] bg-white p-6">
                <div className="mb-6 flex items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-[#111111]">
                    Ringkasan Pemesanan
                  </h2>

                  <span className="text-[10px] font-bold tracking-widest text-[#999999]">
                    {bookingCode}
                  </span>
                </div>

                <div className="flex items-center gap-4 border-b border-[#EEEEEE] pb-6">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F0F0F0]">
                    {bike.image ? (
                      <img
                        src={bike.image}
                        alt={bikeName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Bike size={28} className="text-[#777777]" />
                    )}
                  </div>

                  <div>
                    <p className="text-xs text-[#999999]">Sepeda Pilihan</p>
                    <h3 className="mt-1 font-bold text-[#111111]">
                      {bikeName}
                    </h3>
                    <p className="mt-1 text-xs text-[#888888]">
                      {formatRupiah(bikePrice)} / jam
                    </p>
                  </div>
                </div>

                <div className="space-y-5 py-6">
                  <div className="flex items-start gap-3">
                    <CalendarDays size={18} className="mt-0.5 text-[#888888]" />
                    <div>
                      <p className="text-xs text-[#999999]">Tanggal Penyewaan</p>
                      <p className="mt-1 text-sm font-semibold text-[#111111]">
                        {formatDate(bookingDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock3 size={18} className="mt-0.5 text-[#888888]" />
                    <div>
                      <p className="text-xs text-[#999999]">Jam Penyewaan</p>
                      <p className="mt-1 text-sm font-semibold leading-6 text-[#111111]">
                        {rentalTime}
                      </p>
                      <p className="mt-1 text-xs text-[#999999]">
                        {totalHours} jam penyewaan
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#EEEEEE] pt-5">
                  <p className="mb-3 text-xs font-bold tracking-widest text-[#999999]">
                    INFORMASI PEMESAN
                  </p>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between gap-4">
                      <span className="text-[#888888]">Nama</span>
                      <span className="text-right font-medium text-[#111111]">
                        {customerName}
                      </span>
                    </div>

                    <div className="flex justify-between gap-4">
                      <span className="text-[#888888]">Telepon</span>
                      <span className="text-right font-medium text-[#111111]">
                        {customerPhone}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* RINCIAN TAGIHAN */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-6">
                <h2 className="mb-6 text-lg font-bold text-[#111111]">
                  Rincian Tagihan
                </h2>

                <div className="space-y-4">
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#888888]">Total Biaya Sewa</span>
                    <span className="font-semibold text-[#111111]">
                      {formatRupiah(totalPrice)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#888888]">Uang Muka ({dpPercentage}%)</span>
                    <span className="font-bold text-[#111111]">
                      {formatRupiah(dpAmount)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#888888]">Sisa Pembayaran</span>
                    <span className="font-semibold text-[#111111]">
                      {formatRupiah(remainingAmount)}
                    </span>
                  </div>
                </div>

                <div className="my-5 border-t border-dashed border-[#DDDDDD]" />

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#888888]">Bayar Sekarang</p>
                    <p className="mt-1 text-xs font-bold text-[#111111]">
                      DP {dpPercentage}%
                    </p>
                  </div>

                  <p className="text-xl font-bold text-[#111111]">
                    {formatRupiah(dpAmount)}
                  </p>
                </div>
              </section>

              <div className="flex items-start gap-3 rounded-xl border border-[#E5E5E5] bg-[#EEEEEE] p-5">
                <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-[#555555]" />

                <p className="text-xs leading-5 text-[#666666]">
                  Pesanan tersimpan di perangkat ini. Pembayaran tetap
                  memerlukan pemeriksaan dan verifikasi admin.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Payment
