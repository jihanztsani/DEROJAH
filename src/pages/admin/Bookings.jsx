
import { useMemo, useState } from 'react'
import {
  Search,
  Eye,
  CalendarDays,
  Bike,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Wallet,
  Banknote,
  Landmark,
  X,
  ChevronDown,
  ArrowUpRight,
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

function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-amber-50 text-amber-700',
    Confirmed: 'bg-emerald-50 text-emerald-700',
    Completed: 'bg-blue-50 text-blue-700',
    Cancelled: 'bg-red-50 text-red-700',
    Verified: 'bg-emerald-50 text-emerald-700',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {status}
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

  const stats = useMemo(() => ({
    total: bookings.length,
    pending: bookings.filter((b) => b.status === 'Pending').length,
    confirmed: bookings.filter((b) => b.status === 'Confirmed').length,
    completed: bookings.filter((b) => b.status === 'Completed').length,
  }), [bookings])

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
      label: 'Total Bookings',
      value: stats.total,
      icon: CalendarDays,
      color: 'bg-[#E9EFE7] text-[#304D38]',
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Confirmed',
      value: stats.confirmed,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: Bike,
      color: 'bg-blue-50 text-blue-600',
    },
  ]

  return (
    <div className="space-y-7 pb-10">

      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#849083]">
            Rental Management
          </p>
          <h1 className="font-['Space_Grotesk'] text-2xl font-bold text-[#17251D] md:text-3xl">
            Bookings
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage customer reservations and payment confirmations.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E5E7DF] bg-white px-4 py-2.5 text-sm text-gray-600">
          <CalendarDays size={16} />
          <span>November 2026</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E8E9E1] bg-white p-4 md:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500 md:text-sm">
                  {stat.label}
                </span>
                <div className={`rounded-xl p-2 ${stat.color}`}>
                  <Icon size={18} />
                </div>
              </div>

              <p className="mt-4 font-['Space_Grotesk'] text-2xl font-bold text-[#17251D] md:text-3xl">
                {stat.value}
              </p>
            </div>
          )
        })}
      </div>

      {/* Booking Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E8E9E1] bg-white">

        <div className="flex flex-col gap-4 border-b border-[#ECEDE7] p-4 md:flex-row md:items-center md:justify-between md:p-5">
          <div>
            <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#17251D]">
              All Bookings
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              View and manage all customer reservations.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search booking..."
                className="w-full rounded-xl border border-[#E5E7DF] py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-[#304D38] sm:w-56"
              />
            </div>

            <div className="relative">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#E5E7DF] bg-white py-2.5 pl-3 pr-9 text-sm outline-none focus:border-[#304D38] sm:w-40"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#F8F8F4]">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                <th className="px-5 py-4">Booking</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Bike</th>
                <th className="px-5 py-4">Rental Schedule</th>
                <th className="px-5 py-4">Total</th>
                <th className="px-5 py-4">Booking Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0F0EB]">
              {filteredBookings.map((booking) => (
                <tr
                  key={booking.id}
                  className="transition hover:bg-[#FAFAF7]"
                >
                  <td className="px-5 py-4">
                    <p className="text-sm font-bold text-[#304D38]">
                      {booking.id}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {booking.date}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-[#252925]">
                      {booking.customer}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {booking.phone}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="rounded-lg bg-[#EEF1EA] p-2 text-[#304D38]">
                        <Bike size={17} />
                      </div>
                      <span className="text-sm font-medium text-gray-700">
                        {booking.bike}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-gray-700">
                      {booking.startTime} - {booking.endTime}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {booking.duration}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-bold text-[#252925]">
                      {formatRupiah(booking.total)}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Paid: {formatRupiah(getPaidAmount(booking))}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={booking.status} />
                  </td>

                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => openBooking(booking)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#17251D] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#304D38]"
                    >
                      <Eye size={14} />
                      Details
                    </button>
                  </td>
                </tr>
              ))}

              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <div className="mx-auto mb-3 w-fit rounded-full bg-[#F3F2EA] p-3 text-gray-400">
                      <Search size={22} />
                    </div>
                    <p className="text-sm font-semibold text-gray-600">
                      No bookings found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Try another keyword or status filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#ECEDE7] px-5 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredBookings.length} of {bookings.length} bookings
          </p>
        </div>
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101810]/50 p-3 backdrop-blur-sm md:p-6"
          onClick={closeModal}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#F8F8F4] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E8E9E1] bg-white px-5 py-4 md:px-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                  Booking Details
                </p>
                <h2 className="mt-1 font-['Space_Grotesk'] text-xl font-bold text-[#17251D]">
                  {selectedBooking.id}
                </h2>
              </div>

              <button
                onClick={closeModal}
                className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5 md:p-6">

              {/* Customer Information */}
              <section className="rounded-xl border border-[#E8E9E1] bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Users size={17} className="text-[#304D38]" />
                  <h3 className="text-sm font-bold text-[#17251D]">
                    Customer Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-400">Customer Name</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {selectedBooking.customer}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Phone Number</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {selectedBooking.phone}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-gray-400">Email</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {selectedBooking.email}
                    </p>
                  </div>
                </div>
              </section>

              {/* Rental Information */}
              <section className="rounded-xl border border-[#E8E9E1] bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Bike size={17} className="text-[#304D38]" />
                  <h3 className="text-sm font-bold text-[#17251D]">
                    Rental Information
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-400">Bike</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {selectedBooking.bike}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Rental Date</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {selectedBooking.date}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Rental Hours</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {selectedBooking.startTime} - {selectedBooking.endTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Duration</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {selectedBooking.duration}
                    </p>
                  </div>
                </div>
              </section>

              {/* Booking Status */}
              <section className="rounded-xl border border-[#E8E9E1] bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#17251D]">
                    Booking Status
                  </span>
                  <StatusBadge status={selectedBooking.status} />
                </div>
              </section>

              {/* Payment Summary */}
              <section className="rounded-xl border border-[#E8E9E1] bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Wallet size={17} className="text-[#304D38]" />
                  <h3 className="text-sm font-bold text-[#17251D]">
                    Payment Summary
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total Rental Cost</span>
                    <span className="font-semibold text-gray-800">
                      {formatRupiah(selectedBooking.total)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total Paid</span>
                    <span className="font-semibold text-emerald-700">
                      {formatRupiah(getPaidAmount(selectedBooking))}
                    </span>
                  </div>

                  <div className="flex justify-between border-t border-dashed border-gray-200 pt-3">
                    <span className="text-sm font-semibold text-gray-700">
                      Remaining Payment
                    </span>
                    <span className="text-lg font-bold text-[#17251D]">
                      {formatRupiah(getRemainingAmount(selectedBooking))}
                    </span>
                  </div>
                </div>
              </section>

              {/* Payment History */}
              <section className="rounded-xl border border-[#E8E9E1] bg-white p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Receipt size={17} className="text-[#304D38]" />
                    <h3 className="text-sm font-bold text-[#17251D]">
                      Payment History
                    </h3>
                  </div>
                  <span className="text-xs text-gray-400">
                    {selectedBooking.payments.length} transactions
                  </span>
                </div>

                <div className="space-y-3">
                  {selectedBooking.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="rounded-xl border border-[#ECEDE7] p-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-gray-800">
                            {payment.type}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {payment.date}
                          </p>
                        </div>
                        <StatusBadge status={payment.status} />
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          {payment.method === 'Cash' ? (
                            <Banknote size={15} />
                          ) : (
                            <Landmark size={15} />
                          )}
                          {payment.method}
                        </div>
                        <p className="text-sm font-bold text-[#17251D]">
                          {formatRupiah(payment.amount)}
                        </p>
                      </div>

                      {payment.note && (
                        <p className="mt-2 text-xs text-gray-400">
                          Note: {payment.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* DP Verification */}
              {selectedBooking.payments.some(
                (payment) => payment.type === 'DP' && payment.status === 'Pending'
              ) && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <div className="flex items-start gap-3">
                    <Clock size={19} className="mt-0.5 text-amber-600" />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-amber-800">
                        DP Waiting for Verification
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-amber-700">
                        Check the customer's transfer proof before confirming this payment.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={verifyDP}
                    className="mt-4 w-full rounded-xl bg-[#304D38] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#17251D]"
                  >
                    Confirm DP Payment
                  </button>
                </div>
              )}

              {/* Settlement Form */}
              {getRemainingAmount(selectedBooking) > 0 &&
                !selectedBooking.payments.some(
                  (payment) => payment.type === 'DP' && payment.status === 'Pending'
                ) && (
                <section className="rounded-xl border border-[#DDE5D8] bg-[#F1F5ED] p-4">
                  <div className="flex items-center gap-2">
                    <CircleDollarSign size={18} className="text-[#304D38]" />
                    <h3 className="text-sm font-bold text-[#17251D]">
                      Record Settlement
                    </h3>
                  </div>

                  {!showPaymentForm ? (
                    <>
                      <p className="mt-2 text-xs leading-relaxed text-gray-500">
                        Record the customer's remaining payment using Cash or Transfer.
                      </p>
                      <button
                        onClick={() => {
                          setPaymentAmount(String(getRemainingAmount(selectedBooking)))
                          setShowPaymentForm(true)
                        }}
                        className="mt-4 w-full rounded-xl bg-[#C6F36B] px-4 py-3 text-sm font-bold text-[#17251D] transition hover:bg-[#b5e65c]"
                      >
                        + Add Settlement
                      </button>
                    </>
                  ) : (
                    <form onSubmit={recordPayment} className="mt-4 space-y-4">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                          Payment Amount
                        </label>
                        <input
                          type="number"
                          min="1"
                          max={getRemainingAmount(selectedBooking)}
                          required
                          value={paymentAmount}
                          onChange={(e) => setPaymentAmount(e.target.value)}
                          className="w-full rounded-xl border border-[#DDE5D8] bg-white px-3 py-3 text-sm outline-none focus:border-[#304D38]"
                          placeholder="Enter payment amount"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                          Remaining: {formatRupiah(getRemainingAmount(selectedBooking))}
                        </p>
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-semibold text-gray-600">
                          Payment Method
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {['Cash', 'Transfer'].map((method) => (
                            <button
                              key={method}
                              type="button"
                              onClick={() => setPaymentMethod(method)}
                              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                                paymentMethod === method
                                  ? 'border-[#304D38] bg-[#304D38] text-white'
                                  : 'border-[#DDE5D8] bg-white text-gray-600 hover:border-[#304D38]'
                              }`}
                            >
                              {method === 'Cash' ? (
                                <Banknote size={17} />
                              ) : (
                                <Landmark size={17} />
                              )}
                              {method}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                          Note (Optional)
                        </label>
                        <input
                          type="text"
                          value={paymentNote}
                          onChange={(e) => setPaymentNote(e.target.value)}
                          className="w-full rounded-xl border border-[#DDE5D8] bg-white px-3 py-3 text-sm outline-none focus:border-[#304D38]"
                          placeholder="Add payment note..."
                        />
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setShowPaymentForm(false)}
                          className="flex-1 rounded-xl border border-[#DDE5D8] bg-white px-3 py-3 text-sm font-semibold text-gray-600"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 rounded-xl bg-[#304D38] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#17251D]"
                        >
                          Save Payment
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              )}

              {/* Fully Paid Message */}
              {getRemainingAmount(selectedBooking) === 0 && (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <CheckCircle2 size={21} className="text-emerald-600" />
                  <div>
                    <p className="text-sm font-bold text-emerald-800">
                      Payment Fully Completed
                    </p>
                    <p className="mt-1 text-xs text-emerald-700">
                      All rental costs have been paid and recorded.
                    </p>
                  </div>
                </div>
              )}

            </div>

            <div className="border-t border-[#E8E9E1] bg-white px-5 py-4 md:px-6">
              <button
                onClick={closeModal}
                className="w-full rounded-xl border border-[#E5E7DF] px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default Bookings
