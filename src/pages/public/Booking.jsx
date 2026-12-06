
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
} from 'lucide-react'

function Booking() {
  const location = useLocation()
  const navigate = useNavigate()

  const booking = location.state

  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [notes, setNotes] = useState('')

  // Jika tidak ada data booking, arahkan kembali ke katalog
  if (!booking?.bike) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F5F5F5] px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E5E5E5] text-[#333333]">
          <Bike size={30} />
        </div>

        <h1 className="mt-5 font-['Space_Grotesk'] text-3xl font-bold text-[#111111]">
          No Booking Found
        </h1>

        <p className="mt-3 text-sm text-[#777777]">
          Please select a bicycle and rental schedule first.
        </p>

        <Link
          to="/bikes"
          className="mt-6 rounded-full bg-[#111111] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#333333]"
        >
          Browse Bikes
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
  const dpAmount = Math.ceil(totalPrice * dpPercentage / 100)
  const remainingPayment = totalPrice - dpAmount

  const rentalDate = new Date(`${date}T00:00:00`)

  const formattedDate = rentalDate.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const formatPrice = (price) =>
    `Rp${price.toLocaleString('id-ID')}`

  const handleSubmit = (event) => {
    event.preventDefault()

    navigate('/payment', {
      state: {
        ...booking,
        customer: {
          name: customerName,
          phone: customerPhone,
          email: customerEmail,
          notes,
        },
        dpPercentage,
        dpAmount,
        remainingPayment,
      },
    })
  }

  return (
    <main className="min-h-screen bg-[#F5F5F5]">

      {/* HEADER */}
      <header className="bg-[#111111] px-6 py-5 text-white lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#111111]">
              <Bike size={22} />
            </span>

            <span className="font-['Space_Grotesk'] text-2xl font-bold">
              DEROJAH<span className="text-[#999999]">.</span>
            </span>
          </Link>

          <Link
            to={`/bikes/${bike.slug}`}
            state={booking}
            className="flex items-center gap-2 text-sm text-white/70 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Schedule
          </Link>

        </div>
      </header>

      {/* CONTENT */}
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10 lg:py-14">

        <div className="mb-9">
          <p className="text-xs font-bold tracking-[0.2em] text-[#777777]">
            BOOKING
          </p>

          <h1 className="mt-2 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Confirm Your Booking<span className="text-[#999999]">.</span>
          </h1>

          <p className="mt-3 text-sm text-[#888888]">
            Review your rental details and complete your information.
          </p>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">

          {/* LEFT: CUSTOMER FORM */}
          <section>

            <div className="flex items-center gap-3 border-b border-[#DDDDDD] pb-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5E5E5] text-[#333333]">
                <UserRound size={19} />
              </span>

              <div>
                <h2 className="font-['Space_Grotesk'] text-xl font-bold text-[#111111]">
                  Customer Information
                </h2>

                <p className="mt-1 text-xs text-[#888888]">
                  Enter your contact details.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">

              {/* NAME */}
              <div>
                <label
                  htmlFor="customerName"
                  className="mb-2 block text-sm font-semibold text-[#222222]"
                >
                  Full Name <span className="text-[#777777]">*</span>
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
                    placeholder="Enter your full name"
                    required
                    className="w-full rounded-lg border border-[#DDDDDD] bg-white py-3.5 pl-11 pr-4 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                  />
                </div>
              </div>

              {/* PHONE */}
              <div>
                <label
                  htmlFor="customerPhone"
                  className="mb-2 block text-sm font-semibold text-[#222222]"
                >
                  Phone Number <span className="text-[#777777]">*</span>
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
                    placeholder="e.g. 081234567890"
                    required
                    className="w-full rounded-lg border border-[#DDDDDD] bg-white py-3.5 pl-11 pr-4 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                  />
                </div>

                <p className="mt-2 text-xs text-[#888888]">
                  Make sure your phone number is active.
                </p>
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="customerEmail"
                  className="mb-2 block text-sm font-semibold text-[#222222]"
                >
                  Email Address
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
                    placeholder="Enter your email address"
                    className="w-full rounded-lg border border-[#DDDDDD] bg-white py-3.5 pl-11 pr-4 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                  />
                </div>
              </div>

              {/* NOTES */}
              <div>
                <label
                  htmlFor="notes"
                  className="mb-2 block text-sm font-semibold text-[#222222]"
                >
                  Additional Notes

                  <span className="ml-2 text-xs font-normal text-[#888888]">
                    (Optional)
                  </span>
                </label>

                <textarea
                  id="notes"
                  rows={3}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Any additional information..."
                  className="w-full resize-none rounded-lg border border-[#DDDDDD] bg-white px-4 py-3 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                />
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#111111] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#333333]"
              >
                Continue to Payment
                <ArrowRight size={18} />
              </button>

              <p className="text-center text-xs text-[#888888]">
                Please ensure your information is correct before continuing.
              </p>

            </form>
          </section>

          {/* RIGHT: BOOKING SUMMARY */}
          <aside className="lg:sticky lg:top-8">

            <div className="rounded-xl border border-[#DDDDDD] bg-white p-5 sm:p-6">

              <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-5">
                <h2 className="font-['Space_Grotesk'] text-xl font-bold text-[#111111]">
                  Booking Summary
                </h2>

                <span className="rounded-full bg-[#F0F0F0] px-3 py-1 text-[10px] font-bold tracking-wider text-[#444444]">
                  REVIEW
                </span>
              </div>

              {/* BIKE */}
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

                  <h3 className="mt-1 font-['Space_Grotesk'] text-lg font-bold text-[#111111]">
                    {bike.name}
                  </h3>

                  <p className="mt-1 text-xs text-[#888888]">
                    {formatPrice(bike.price)} / hour
                  </p>
                </div>
              </div>

              <div className="space-y-4 border-t border-[#EEEEEE] py-5">

                {/* DATE */}
                <div className="flex gap-3">
                  <CalendarDays
                    size={18}
                    className="mt-0.5 text-[#555555]"
                  />

                  <div>
                    <p className="text-xs text-[#888888]">
                      Rental Date
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#222222]">
                      {formattedDate}
                    </p>
                  </div>
                </div>

                {/* TIME */}
                <div className="flex gap-3">
                  <Clock3
                    size={18}
                    className="mt-0.5 text-[#555555]"
                  />

                  <div>
                    <p className="text-xs text-[#888888]">
                      Rental Hours
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#222222]">
                      {startTime} – {endTime}
                    </p>

                    <p className="mt-1 text-xs text-[#888888]">
                      {selectedSlots.length} hour
                      {selectedSlots.length > 1 ? 's' : ''} selected
                    </p>
                  </div>
                </div>

              </div>

              {/* PRICE DETAILS */}
              <div className="border-t border-[#EEEEEE] pt-5">
                <h3 className="mb-4 text-sm font-bold text-[#111111]">
                  Payment Details
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#888888]">
                      Rental Price
                    </span>

                    <span className="font-semibold text-[#222222]">
                      {formatPrice(bike.price)} × {selectedSlots.length}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-[#888888]">
                      Total Rental
                    </span>

                    <span className="font-semibold text-[#222222]">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 border-t border-dashed border-[#DDDDDD] pt-5">
                  <div className="flex justify-between gap-3">
                    <span className="text-sm text-[#888888]">
                      Down Payment ({dpPercentage}%)
                    </span>

                    <span className="text-sm font-bold text-[#111111]">
                      {formatPrice(dpAmount)}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between gap-3">
                    <span className="text-sm text-[#888888]">
                      Remaining Payment
                    </span>

                    <span className="text-sm font-semibold text-[#222222]">
                      {formatPrice(remainingPayment)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 rounded-lg bg-[#111111] p-4 text-white">
                  <p className="text-xs text-white/60">
                    Pay Now (DP {dpPercentage}%)
                  </p>

                  <p className="mt-1 font-['Space_Grotesk'] text-2xl font-bold text-white">
                    {formatPrice(dpAmount)}
                  </p>
                </div>

              </div>

              {/* NOTICE */}
              <div className="mt-5 flex gap-3 rounded-lg bg-[#F0F0F0] p-3">
                <ShieldCheck
                  size={19}
                  className="shrink-0 text-[#444444]"
                />

                <p className="text-xs leading-5 text-[#666666]">
                  Review your booking details before proceeding to payment.
                </p>
              </div>

            </div>

          </aside>

        </div>
      </div>
    </main>
  )
}

export default Booking
