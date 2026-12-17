
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Bike,
  CalendarDays,
  Clock3,
  CreditCard,
  MessageCircle,
  QrCode,
  ShieldCheck,
} from 'lucide-react'

import logo from '../../assets/logo hitam.png'

const formatRupiah = (amount) =>
  `Rp${Number(amount || 0).toLocaleString('id-ID')}`

const formatDate = (date) => {
  if (!date) return '-'

  const parsedDate = new Date(`${date}T00:00:00`)

  if (Number.isNaN(parsedDate.getTime())) return date

  return parsedDate.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function Payment() {
  const { state: booking } = useLocation()
  const [qrUnavailable, setQrUnavailable] = useState(false)

  const items = Array.isArray(booking?.items) ? booking.items : []

  const bookingCode = booking?.bookingCode || '-'
  const customerName = booking?.customerName || '-'
  const customerPhone = booking?.customerPhone || '-'
  const customerEmail = booking?.customerEmail || '-'

  const durationHours = Number(booking?.durationHours || 0)
  const totalPrice = Number(booking?.totalPrice || 0)
  const dpAmount = Number(booking?.dpAmount || 0)
  const remainingPayment = Number(booking?.remainingPayment || 0)
  const dpPercentage = Number(booking?.dpPercentage || 50)

  const isValidBooking = Boolean(
    booking?.bookingId &&
    bookingCode !== '-' &&
    items.length > 0 &&
    customerName !== '-' &&
    customerPhone !== '-' &&
    totalPrice > 0 &&
    dpAmount > 0,
  )

  const whatsappNumber = '6289563606037'

  const whatsappMessage = `
Halo Admin DEROJAH, saya ingin mengonfirmasi pembayaran DP pemesanan sepeda.

*INFORMASI PELANGGAN*
Nama: ${customerName}
Nomor Telepon: ${customerPhone}
Email: ${customerEmail}

*DETAIL PEMESANAN*
Kode Booking: ${bookingCode}
Tanggal Mulai: ${formatDate(booking?.date)}
Jam Mulai: ${booking?.startTime || '-'}
Jam Selesai: ${booking?.endTime || '-'}
Durasi: ${durationHours} jam

Sepeda:
${items.map((item, index) => `${index + 1}. ${item.name}`).join('\n')}

*RINCIAN PEMBAYARAN*
Total Biaya Sewa: ${formatRupiah(totalPrice)}
DP (${dpPercentage}%): ${formatRupiah(dpAmount)}
Sisa Pembayaran: ${formatRupiah(remainingPayment)}

Metode Pembayaran: QRIS Statis
Status: Menunggu Verifikasi Admin

Saya telah melakukan pembayaran DP. Bukti pembayaran akan saya lampirkan pada pesan ini.

Mohon bantu periksa dan konfirmasi pembayaran saya.

Terima kasih.
  `.trim()

  const whatsappLink =
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`

  if (!isValidBooking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-6">
        <div className="w-full max-w-md rounded-xl border border-[#E5E5E5] bg-white p-8 text-center">
          <CreditCard size={36} className="mx-auto text-[#555555]" />

          <h1 className="mt-5 text-2xl font-bold text-[#111111]">
            Data Pemesanan Tidak Ditemukan
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#777777]">
            Silakan lakukan pemesanan kembali untuk melanjutkan pembayaran.
          </p>

          <Link
            to="/bikes"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#111111] px-7 py-3 text-sm font-semibold text-white"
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

      <div className="px-5 pb-20 pt-10 lg:px-10 lg:pt-14">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="text-xs font-bold tracking-[0.3em] text-[#888888]">
              TAHAP PEMBAYARAN
            </p>

            <div className="mt-5 flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <h1 className="text-4xl font-bold leading-tight tracking-tight text-[#111111] sm:text-5xl">
                SELESAIKAN
                <br />
                <span className="text-[#999999]">
                  PEMBAYARANMU.
                </span>
              </h1>

              <div className="flex items-center gap-2 text-sm text-[#777777]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white">
                  3
                </span>
                Pembayaran uang muka
              </div>
            </div>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">
            <div className="space-y-6">
              {/* PEMBAYARAN QRIS */}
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
                        Pindai QR untuk membayar uang muka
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
                      Uang muka sebesar {dpPercentage}% dari total biaya sewa.
                    </p>
                  </div>

                  {/* QRIS STATIS */}
                  <div className="mx-auto max-w-sm">
                    {!qrUnavailable ? (
                      <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                        <img
                          src="/images/qris-derojah.png"
                          alt="QRIS DEROJAH"
                          className="mx-auto aspect-square w-full max-w-[320px] object-contain"
                          onError={() => setQrUnavailable(true)}
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-square flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#CCCCCC] bg-[#FAFAFA] p-6 text-center">
                        <QrCode size={64} className="text-[#999999]" />

                        <p className="mt-5 text-sm font-bold text-[#111111]">
                          QRIS Belum Tersedia
                        </p>

                        <p className="mt-2 text-xs leading-5 text-[#888888]">
                          Gambar QRIS DEROJAH belum dipasang. Silakan hubungi admin untuk informasi pembayaran.
                        </p>
                      </div>
                    )}

                    <p className="mt-4 text-center text-xs leading-5 text-[#888888]">
                      Gunakan QRIS resmi DEROJAH dan masukkan nominal pembayaran secara manual sesuai jumlah DP.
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
                        'Pindai QRIS DEROJAH.',
                        'Masukkan nominal sesuai jumlah DP yang tertera.',
                        'Periksa nominal dan selesaikan pembayaran.',
                        'Simpan bukti transaksi untuk dikirim ke admin.',
                      ].map((instruction, index) => (
                        <div key={instruction} className="flex items-start gap-3">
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
                      Setelah membayar, kirim detail pemesanan dan lampirkan bukti transaksi kepada admin DEROJAH.
                    </p>
                  </div>
                </div>

                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 flex w-full items-center justify-center gap-3 rounded-full bg-[#111111] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#333333]"
                >
                  <MessageCircle size={19} />
                  Konfirmasi via WhatsApp
                  <ArrowUpRight size={17} />
                </a>

                <div className="mt-5 flex items-start gap-2">
                  <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#777777]" />

                  <p className="text-xs leading-5 text-[#999999]">
                    Lampirkan bukti pembayaran secara manual di WhatsApp. Status pembayaran tetap menunggu verifikasi admin.
                  </p>
                </div>
              </section>

              {/* LACAK PESANAN */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
                <h2 className="text-lg font-bold text-[#111111]">
                  Ingin Memeriksa Pesanan?
                </h2>

                <p className="mt-2 text-sm leading-6 text-[#777777]">
                  Periksa status pemesanan melalui halaman Lacak Pesanan.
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

            {/* RINGKASAN */}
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

                <div className="space-y-4 border-b border-[#EEEEEE] pb-6">
                  {items.map((item) => (
                    <div key={item.bike_id} className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#F0F0F0]">
                        <Bike size={23} className="text-[#777777]" />
                      </div>

                      <div>
                        <p className="text-xs text-[#999999]">Sepeda</p>
                        <p className="font-bold text-[#111111]">
                          {item.name}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-5 py-6">
                  <div className="flex items-start gap-3">
                    <CalendarDays size={18} className="mt-0.5 text-[#888888]" />
                    <div>
                      <p className="text-xs text-[#999999]">Tanggal Mulai</p>
                      <p className="mt-1 text-sm font-semibold text-[#111111]">
                        {formatDate(booking.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock3 size={18} className="mt-0.5 text-[#888888]" />
                    <div>
                      <p className="text-xs text-[#999999]">Waktu Penyewaan</p>
                      <p className="mt-1 text-sm font-semibold text-[#111111]">
                        {booking.startTime} – {booking.endTime}
                      </p>
                      <p className="mt-1 text-xs text-[#999999]">
                        {durationHours} jam penyewaan
                      </p>
                    </div>
                  </div>

                  {booking.endDate && booking.endDate !== booking.date && (
                    <div className="flex items-start gap-3">
                      <CalendarDays size={18} className="mt-0.5 text-[#888888]" />
                      <div>
                        <p className="text-xs text-[#999999]">Tanggal Selesai</p>
                        <p className="mt-1 text-sm font-semibold text-[#111111]">
                          {formatDate(booking.endDate)}
                        </p>
                      </div>
                    </div>
                  )}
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
                    <span className="text-[#888888]">DP ({dpPercentage}%)</span>
                    <span className="font-bold text-[#111111]">
                      {formatRupiah(dpAmount)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#888888]">Sisa Pembayaran</span>
                    <span className="font-semibold text-[#111111]">
                      {formatRupiah(remainingPayment)}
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
                <ShieldCheck size={19} className="mt-0.5 shrink-0 text-[#555555]" />

                <p className="text-xs leading-5 text-[#666666]">
                  Pesanan sudah dibuat di database. Pembayaran tetap berstatus menunggu verifikasi sampai admin memeriksa bukti transaksi.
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
