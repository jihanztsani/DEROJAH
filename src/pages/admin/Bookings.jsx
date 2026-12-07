
import { useMemo, useState } from 'react'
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
} from 'lucide-react'

const initialBookings = [
  {
    id: 'DRJ-001',
    customer: 'Andi Saputra',
    phone: '0812-3456-7890',
    email: 'andi@gmail.com',
    bike: 'Mountain Explorer',
    date: '26 Nov 2026',
    startTime: '08:00',
    endTime: '11:00',
    duration: '3 jam',
    total: 100000,
    status: 'Confirmed',
    payments: [
      {
        id: 1,
        type: 'DP',
        method: 'Transfer',
        amount: 30000,
        date: '26 Nov 2026, 07:30',
        status: 'Verified',
      },
    ],
  },
  {
    id: 'DRJ-002',
    customer: 'Budi Santoso',
    phone: '0813-4567-8901',
    email: 'budi@gmail.com',
    bike: 'City Cruiser',
    date: '26 Nov 2026',
    startTime: '13:00',
    endTime: '16:00',
    duration: '3 jam',
    total: 75000,
    status: 'Pending',
    payments: [
      {
        id: 1,
        type: 'DP',
        method: 'Transfer',
        amount: 25000,
        date: '26 Nov 2026, 09:15',
        status: 'Pending',
      },
    ],
  },
  {
    id: 'DRJ-003',
    customer: 'Citra Amelia',
    phone: '0821-5678-9012',
    email: 'citra@gmail.com',
    bike: 'Road Performance',
    date: '27 Nov 2026',
    startTime: '09:00',
    endTime: '12:00',
    duration: '3 jam',
    total: 120000,
    status: 'Confirmed',
    payments: [
      {
        id: 1,
        type: 'DP',
        method: 'Transfer',
        amount: 36000,
        date: '26 Nov 2026, 10:00',
        status: 'Verified',
      },
    ],
  },
  {
    id: 'DRJ-004',
    customer: 'Dimas Pratama',
    phone: '0852-6789-0123',
    email: 'dimas@gmail.com',
    bike: 'Mountain Explorer',
    date: '25 Nov 2026',
    startTime: '14:00',
    endTime: '17:00',
    duration: '3 jam',
    total: 90000,
    status: 'Completed',
    payments: [
      {
        id: 1,
        type: 'DP',
        method: 'Transfer',
        amount: 30000,
        date: '24 Nov 2026, 15:00',
        status: 'Verified',
      },
      {
        id: 2,
        type: 'Pelunasan',
        method: 'Cash',
        amount: 60000,
        date: '25 Nov 2026, 17:00',
        status: 'Verified',
      },
    ],
  },
  {
    id: 'DRJ-005',
    customer: 'Nadia Putri',
    phone: '0819-7890-1234',
    email: 'nadia@gmail.com',
    bike: 'City Cruiser',
    date: '28 Nov 2026',
    startTime: '10:00',
    endTime: '12:00',
    duration: '2 jam',
    total: 50000,
    status: 'Confirmed',
    payments: [
      {
        id: 1,
        type: 'DP',
        method: 'Transfer',
        amount: 15000,
        date: '26 Nov 2026, 11:00',
        status: 'Verified',
      },
    ],
  },
]

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)

const getPaidAmount = (booking) =>
  booking.payments
    .filter((payment) => payment.status === 'Verified')
    .reduce((total, payment) => total + payment.amount, 0)

const getRemainingAmount = (booking) =>
  Math.max(booking.total - getPaidAmount(booking), 0)

const statusLabels = {
  Pending: 'Menunggu',
  Confirmed: 'Dikonfirmasi',
  Completed: 'Selesai',
  Cancelled: 'Dibatalkan',
  Verified: 'Terverifikasi',
}

function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-[#F5F5F5] text-[#777777] border-[#E5E5E5]',
    Confirmed: 'bg-[#E5E5E5] text-[#222222] border-[#D5D5D5]',
    Completed: 'bg-[#DADADA] text-[#222222] border-[#CCCCCC]',
    Cancelled: 'bg-white text-[#888888] border-[#E5E5E5]',
    Verified: 'bg-[#E5E5E5] text-[#222222] border-[#D5D5D5]',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[status] ||
        'border-[#E5E5E5] bg-[#F5F5F5] text-[#666666]'
      }`}
    >
      {statusLabels[status] || status}
    </span>
  )
}

function Bookings() {
  const [bookings, setBookings] = useState(initialBookings)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentNote, setPaymentNote] = useState('')
  const [showPaymentForm, setShowPaymentForm] = useState(false)

  const stats = useMemo(
    () => ({
      total: bookings.length,
      pending: bookings.filter((b) => b.status === 'Pending').length,
      confirmed: bookings.filter((b) => b.status === 'Confirmed').length,
      completed: bookings.filter((b) => b.status === 'Completed').length,
    }),
    [bookings]
  )

  const filteredBookings = bookings.filter((booking) => {
    const keyword = search.toLowerCase()

    const matchesSearch =
      booking.id.toLowerCase().includes(keyword) ||
      booking.customer.toLowerCase().includes(keyword) ||
      booking.bike.toLowerCase().includes(keyword)

    const matchesStatus =
      filterStatus === 'All' || booking.status === filterStatus

    return matchesSearch && matchesStatus
  })

  const openBooking = (booking) => {
    setSelectedBooking(booking)
    setShowPaymentForm(false)
    setPaymentAmount('')
    setPaymentNote('')
    setPaymentMethod('Cash')
  }

  const updateBooking = (updatedBooking) => {
    setBookings((current) =>
      current.map((booking) =>
        booking.id === updatedBooking.id ? updatedBooking : booking
      )
    )

    setSelectedBooking(updatedBooking)
  }

  const verifyDP = () => {
    if (!selectedBooking) return

    const updatedBooking = {
      ...selectedBooking,
      status: 'Confirmed',
      payments: selectedBooking.payments.map((payment) =>
        payment.type === 'DP'
          ? { ...payment, status: 'Verified' }
          : payment
      ),
    }

    updateBooking(updatedBooking)
  }

  const recordPayment = (event) => {
    event.preventDefault()

    if (!selectedBooking) return

    const amount = Number(paymentAmount)
    const remaining = getRemainingAmount(selectedBooking)

    if (!amount || amount <= 0 || amount > remaining) {
      alert('Nominal pembayaran tidak valid.')
      return
    }

    const newPayment = {
      id: Date.now(),
      type: 'Pelunasan',
      method: paymentMethod,
      amount,
      date: new Date().toLocaleString('id-ID'),
      status: 'Verified',
      note: paymentNote,
    }

    const updatedBooking = {
      ...selectedBooking,
      payments: [...selectedBooking.payments, newPayment],
    }

    updateBooking(updatedBooking)
    setShowPaymentForm(false)
    setPaymentAmount('')
    setPaymentNote('')
  }

  const closeModal = () => {
    setSelectedBooking(null)
    setShowPaymentForm(false)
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

  return (
    <div className="space-y-7 pb-10">
      {/* Judul Halaman */}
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
          <span>November 2026</span>
        </div>
      </div>

      {/* Ringkasan */}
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

      {/* Tabel Penyewaan */}
      <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#EEEEEE] p-4 md:flex-row md:items-center md:justify-between md:p-5">
          <div>
            <h2 className="text-lg font-bold text-[#111111]">
              Seluruh Data Penyewaan
            </h2>

            <p className="mt-1 text-xs text-[#888888]">
              Lihat dan kelola semua pemesanan pelanggan.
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
                placeholder="Cari data penyewaan..."
                className="w-full rounded-xl border border-[#E5E5E5] bg-white py-2.5 pl-9 pr-3 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111] sm:w-56"
              />
            </div>

            <div className="relative">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#E5E5E5] bg-white py-2.5 pl-3 pr-9 text-sm text-[#333333] outline-none transition focus:border-[#111111] sm:w-44"
              >
                <option value="All">Semua Status</option>
                <option value="Pending">Menunggu</option>
                <option value="Confirmed">Dikonfirmasi</option>
                <option value="Completed">Selesai</option>
                <option value="Cancelled">Dibatalkan</option>
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#888888]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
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
              {filteredBookings.map((booking) => (
                <tr
                  key={booking.id}
                  className="transition hover:bg-[#FAFAFA]"
                >
                  <td className="px-5 py-4">
                    <p className="text-sm font-bold text-[#111111]">
                      {booking.id}
                    </p>

                    <p className="mt-1 text-xs text-[#999999]">
                      {booking.date}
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
                    <div className="flex items-center gap-2">
                      <div className="rounded-lg bg-[#F0F0F0] p-2 text-[#333333]">
                        <Bike size={17} />
                      </div>

                      <span className="text-sm font-medium text-[#555555]">
                        {booking.bike}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-[#444444]">
                      {booking.startTime} - {booking.endTime}
                    </p>

                    <p className="mt-1 text-xs text-[#999999]">
                      {booking.duration}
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
              ))}

              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <div className="mx-auto mb-3 w-fit rounded-full bg-[#F0F0F0] p-3 text-[#888888]">
                      <Search size={22} />
                    </div>

                    <p className="text-sm font-semibold text-[#444444]">
                      Data penyewaan tidak ditemukan
                    </p>

                    <p className="mt-1 text-xs text-[#999999]">
                      Coba kata kunci atau filter status lainnya.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#EEEEEE] px-5 py-4">
          <p className="text-xs text-[#999999]">
            Menampilkan {filteredBookings.length} dari {bookings.length} data
            penyewaan
          </p>
        </div>
      </div>

      {/* Modal Detail Penyewaan */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm md:p-6"
          onClick={closeModal}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#F7F7F7] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Kepala Modal */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EEEEEE] bg-white px-5 py-4 md:px-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#999999]">
                  Detail Penyewaan
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#111111]">
                  {selectedBooking.id}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl p-2 text-[#888888] transition hover:bg-[#F0F0F0] hover:text-[#111111]"
                aria-label="Tutup"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5 md:p-6">
              {/* Informasi Pelanggan */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Users size={17} className="text-[#333333]" />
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
                      {selectedBooking.email}
                    </p>
                  </div>
                </div>
              </section>

              {/* Informasi Penyewaan */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Bike size={17} className="text-[#333333]" />
                  <h3 className="text-sm font-bold text-[#111111]">
                    Informasi Penyewaan
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#999999]">Sepeda</p>
                    <p className="mt-1 text-sm font-semibold text-[#333333]">
                      {selectedBooking.bike}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#999999]">Tanggal Sewa</p>
                    <p className="mt-1 text-sm font-semibold text-[#333333]">
                      {selectedBooking.date}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#999999]">Waktu Penyewaan</p>
                    <p className="mt-1 text-sm font-semibold text-[#333333]">
                      {selectedBooking.startTime} - {selectedBooking.endTime}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#999999]">Durasi</p>
                    <p className="mt-1 text-sm font-semibold text-[#333333]">
                      {selectedBooking.duration}
                    </p>
                  </div>
                </div>
              </section>

              {/* Status Penyewaan */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#111111]">
                    Status Penyewaan
                  </span>

                  <StatusBadge status={selectedBooking.status} />
                </div>
              </section>

              {/* Ringkasan Pembayaran */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Wallet size={17} className="text-[#333333]" />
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

              {/* Riwayat Pembayaran */}
              <section className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Receipt size={17} className="text-[#333333]" />
                    <h3 className="text-sm font-bold text-[#111111]">
                      Riwayat Pembayaran
                    </h3>
                  </div>

                  <span className="text-xs text-[#999999]">
                    {selectedBooking.payments.length} transaksi
                  </span>
                </div>

                <div className="space-y-3">
                  {selectedBooking.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="rounded-xl border border-[#EEEEEE] p-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-[#333333]">
                            {payment.type === 'DP'
                              ? 'Uang Muka (DP)'
                              : 'Pelunasan'}
                          </p>

                          <p className="mt-1 text-xs text-[#999999]">
                            {payment.date}
                          </p>
                        </div>

                        <StatusBadge status={payment.status} />
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-[#777777]">
                          {payment.method === 'Cash' ? (
                            <Banknote size={15} />
                          ) : (
                            <Landmark size={15} />
                          )}

                          {payment.method === 'Cash'
                            ? 'Tunai'
                            : 'Transfer Bank'}
                        </div>

                        <p className="text-sm font-bold text-[#111111]">
                          {formatRupiah(payment.amount)}
                        </p>
                      </div>

                      {payment.note && (
                        <p className="mt-2 text-xs text-[#888888]">
                          Catatan: {payment.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Verifikasi DP */}
              {selectedBooking.payments.some(
                (payment) =>
                  payment.type === 'DP' && payment.status === 'Pending'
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
                    onClick={verifyDP}
                    className="mt-4 w-full rounded-xl bg-[#111111] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#333333]"
                  >
                    Konfirmasi Pembayaran DP
                  </button>
                </div>
              )}

              {/* Form Pelunasan */}
              {getRemainingAmount(selectedBooking) > 0 &&
                !selectedBooking.payments.some(
                  (payment) =>
                    payment.type === 'DP' && payment.status === 'Pending'
                ) && (
                  <section className="rounded-xl border border-[#DDDDDD] bg-[#F0F0F0] p-4">
                    <div className="flex items-center gap-2">
                      <CircleDollarSign
                        size={18}
                        className="text-[#333333]"
                      />

                      <h3 className="text-sm font-bold text-[#111111]">
                        Catat Pelunasan
                      </h3>
                    </div>

                    {!showPaymentForm ? (
                      <>
                        <p className="mt-2 text-xs leading-relaxed text-[#777777]">
                          Catat pembayaran sisa biaya sewa melalui tunai atau
                          transfer bank.
                        </p>

                        <button
                          type="button"
                          onClick={() => {
                            setPaymentAmount(
                              String(getRemainingAmount(selectedBooking))
                            )
                            setShowPaymentForm(true)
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
                            {['Cash', 'Transfer'].map((method) => (
                              <button
                                key={method}
                                type="button"
                                onClick={() => setPaymentMethod(method)}
                                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                                  paymentMethod === method
                                    ? 'border-[#111111] bg-[#111111] text-white'
                                    : 'border-[#DDDDDD] bg-white text-[#555555] hover:border-[#111111]'
                                }`}
                              >
                                {method === 'Cash' ? (
                                  <Banknote size={17} />
                                ) : (
                                  <Landmark size={17} />
                                )}

                                {method === 'Cash'
                                  ? 'Tunai'
                                  : 'Transfer Bank'}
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
                            placeholder="Tambahkan catatan pembayaran..."
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setShowPaymentForm(false)}
                            className="flex-1 rounded-xl border border-[#DDDDDD] bg-white px-3 py-3 text-sm font-semibold text-[#555555] transition hover:bg-[#F5F5F5]"
                          >
                            Batal
                          </button>

                          <button
                            type="submit"
                            className="flex-1 rounded-xl bg-[#111111] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#333333]"
                          >
                            Simpan Pembayaran
                          </button>
                        </div>
                      </form>
                    )}
                  </section>
                )}

              {/* Pembayaran Lunas */}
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
            </div>

            {/* Tombol Tutup */}
            <div className="border-t border-[#EEEEEE] bg-white px-5 py-4 md:px-6">
              <button
                type="button"
                onClick={closeModal}
                className="w-full rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm font-semibold text-[#555555] transition hover:bg-[#F5F5F5] hover:text-[#111111]"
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
