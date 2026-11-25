
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Bike,
  CalendarDays,
  Clock3,
} from 'lucide-react'

import { bikes } from '../../data/bikes'

// Jam operasional: 07.00 sampai 00.00
const openingHour = 7
const closingHour = 24

// Simulasi jadwal yang sudah dipesan.
// Setiap slot mewakili satu jam penyewaan.
const bookedSlotsByDay = {
  0: ['09:00', '14:00', '18:00'],
  1: ['08:00', '10:00', '14:00', '19:00'],
  2: ['07:00', '11:00', '15:00', '20:00'],
  3: ['09:00', '12:00', '16:00', '21:00'],
  4: ['08:00', '13:00', '17:00', '22:00'],
  5: ['10:00', '14:00', '18:00', '23:00'],
  6: ['07:00', '11:00', '15:00', '19:00'],
}

// Membuat format jam, termasuk 00.00 untuk tengah malam
const formatTime = (hour) =>
  `${String(hour % 24).padStart(2, '0')}:00`

// Mengubah tanggal menjadi format YYYY-MM-DD lokal
const formatDateKey = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function BikeDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()

  const bike = bikes.find((item) => item.slug === slug)

  // Membuat daftar tanggal untuk 7 hari ke depan
  const dates = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const date = new Date()
        date.setDate(date.getDate() + index)
        return date
      }),
    [],
  )

  const [selectedDate, setSelectedDate] = useState(0)
  const [selectedSlots, setSelectedSlots] = useState([])

  // Membuat slot dari 07.00 sampai 23.00
  const slots = Array.from(
    { length: closingHour - openingHour },
    (_, index) => formatTime(openingHour + index),
  )

  // Mengambil jadwal yang sudah dipesan pada tanggal terpilih
  const bookedSlots = bookedSlotsByDay[selectedDate] || []

  // Memeriksa apakah suatu slot tersedia
  const isSlotAvailable = (time) =>
    !bookedSlots.includes(time)

  // Memeriksa apakah tanggal masih memiliki slot kosong
  const isDateAvailable = (index) => {
    const booked = bookedSlotsByDay[index] || []

    return slots.some((slot) => !booked.includes(slot))
  }

  // Mengganti tanggal dan menghapus pilihan jam sebelumnya
  const handleDateChange = (index) => {
    if (!isDateAvailable(index)) return

    setSelectedDate(index)
    setSelectedSlots([])
  }

  // Memilih slot jam.
  // Customer hanya dapat memilih jam yang berurutan.
  const handleSlotClick = (slot) => {
    if (!isSlotAvailable(slot)) return

    const clickedIndex = slots.indexOf(slot)

    if (selectedSlots.length === 0) {
      setSelectedSlots([slot])
      return
    }

    const selectedIndexes = selectedSlots
      .map((item) => slots.indexOf(item))
      .sort((a, b) => a - b)

    const firstIndex = selectedIndexes[0]
    const lastIndex = selectedIndexes[selectedIndexes.length - 1]

    // Jika slot sudah dipilih, customer bisa menghapus
    // pilihan dari bagian awal atau akhir.
    if (selectedSlots.includes(slot)) {
      if (selectedIndexes.length === 1) {
        setSelectedSlots([])
      } else if (clickedIndex === firstIndex) {
        setSelectedSlots(
          selectedSlots.filter((item) => item !== slot),
        )
      } else if (clickedIndex === lastIndex) {
        setSelectedSlots(
          selectedSlots.filter((item) => item !== slot),
        )
      }

      return
    }

    // Menambahkan slot di sebelah pilihan sebelumnya
    if (
      clickedIndex === firstIndex - 1 ||
      clickedIndex === lastIndex + 1
    ) {
      const nextIndexes = [
        ...selectedIndexes,
        clickedIndex,
      ].sort((a, b) => a - b)

      const nextSlots = nextIndexes.map(
        (index) => slots[index],
      )

      // Tidak boleh memilih slot yang sudah dipesan
      const hasBookedSlot = nextSlots.some(
        (item) => !isSlotAvailable(item),
      )

      if (!hasBookedSlot) {
        setSelectedSlots(nextSlots)
      }

      return
    }

    // Jika memilih jam lain yang tidak berurutan,
    // pilihan sebelumnya diganti dengan jam baru.
    setSelectedSlots([slot])
  }

  // Menghitung harga berdasarkan jumlah slot
  const totalPrice = selectedSlots.length * (bike?.price || 0)

  // Membuat informasi waktu yang dipilih
  const sortedSelectedSlots = [...selectedSlots].sort(
    (a, b) => slots.indexOf(a) - slots.indexOf(b),
  )

  const firstSelected = sortedSelectedSlots[0]
  const lastSelected = sortedSelectedSlots[
    sortedSelectedSlots.length - 1
  ]

  const selectedEndTime = lastSelected
    ? formatTime(Number(lastSelected.slice(0, 2)) + 1)
    : null

  // Melanjutkan ke halaman konfirmasi
  const handleConfirmBooking = () => {
    if (selectedSlots.length === 0) return

    navigate('/booking', {
      state: {
        bike,
        date: formatDateKey(dates[selectedDate]),
        startTime: firstSelected,
        endTime: selectedEndTime,
        selectedSlots: sortedSelectedSlots,
        totalPrice,
      },
    })
  }

  // Jika sepeda tidak ditemukan
  if (!bike) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F3F2EA] px-6 text-center">
        <Bike size={48} className="text-[#52704C]" />

        <h1 className="mt-5 font-['Space_Grotesk'] text-3xl font-bold text-[#17251D]">
          Bike Not Found
        </h1>

        <p className="mt-3 text-sm text-[#777F75]">
          The bicycle you are looking for is unavailable.
        </p>

        <Link
          to="/bikes"
          className="mt-6 rounded-full bg-[#17251D] px-6 py-3 text-sm font-bold text-white"
        >
          Back to Bikes
        </Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#F3F2EA]">

      {/* HEADER */}
      <header className="bg-[#17251D] px-6 py-5 text-white lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C6F36B] text-[#17251D]">
              <Bike size={22} />
            </span>

            <span className="font-['Space_Grotesk'] text-2xl font-bold">
              DEROJAH<span className="text-[#C6F36B]">.</span>
            </span>
          </Link>

          <Link
            to="/bikes"
            className="flex items-center gap-2 text-sm text-white/70 transition hover:text-[#C6F36B]"
          >
            <ArrowLeft size={17} />
            Back to Bikes
          </Link>

        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10 lg:py-14">

        {/* TWO COLUMN LAYOUT */}
        <div className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">

          {/* LEFT: BIKE INFORMATION */}
          <section>

            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#E4E7DF]">
              <img
                src={bike.image}
                alt={bike.name}
                className="h-full w-full object-cover"
              />

              <span className="absolute bottom-4 left-4 rounded-full bg-[#C6F36B] px-4 py-2 text-[10px] font-bold tracking-widest text-[#17251D]">
                {bike.tag}
              </span>
            </div>

            <div className="mt-6">

              <p className="text-xs font-bold tracking-[0.2em] text-[#52704C]">
                {bike.category}
              </p>

              <h1 className="mt-2 font-['Space_Grotesk'] text-3xl font-bold text-[#17251D] sm:text-4xl">
                {bike.name}
                <span className="text-[#8A9488]">.</span>
              </h1>

              <p className="mt-3 max-w-md text-sm leading-7 text-[#777F75]">
                {bike.description}
              </p>

              <div className="mt-5 border-t border-[#DDE1D8] pt-5">
                <p className="text-xs text-[#858D83]">
                  Rental Price
                </p>

                <p className="mt-1 font-['Space_Grotesk'] text-2xl font-bold text-[#17251D]">
                  Rp{bike.price.toLocaleString('id-ID')}

                  <span className="ml-2 text-xs font-normal text-[#858D83]">
                    / hour
                  </span>
                </p>
              </div>

            </div>
          </section>

          {/* RIGHT: AVAILABILITY */}
          <section>

            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#52704C]">
                RESERVATION
              </p>

              <h2 className="mt-2 font-['Space_Grotesk'] text-2xl font-bold text-[#17251D]">
                Select Date & Time
              </h2>

              <p className="mt-2 text-sm text-[#858D83]">
                Select your preferred date and available hours.
              </p>
            </div>

            {/* DATE SELECTION */}
            <div className="mt-7">

              <div className="mb-3 flex items-center gap-2">
                <CalendarDays
                  size={17}
                  className="text-[#52704C]"
                />

                <h3 className="text-sm font-bold text-[#17251D]">
                  Select Date
                </h3>
              </div>

              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {dates.map((date, index) => {
                  const available = isDateAvailable(index)
                  const selected = selectedDate === index

                  return (
                    <button
                      key={date.toDateString()}
                      type="button"
                      disabled={!available}
                      onClick={() => handleDateChange(index)}
                      className={`rounded-lg border px-1 py-3 text-center transition ${
                        !available
                          ? 'cursor-not-allowed border-[#F0D8D5] bg-[#FAEEEC] text-[#B94D45] opacity-70'
                          : selected
                            ? 'border-[#304D38] bg-[#304D38] text-white'
                            : 'border-[#E1E5DC] text-[#17251D] hover:border-[#52704C]'
                      }`}
                    >
                      <p
                        className={`text-[10px] ${
                          selected
                            ? 'text-white/70'
                            : 'text-[#858D83]'
                        }`}
                      >
                        {date.toLocaleDateString('en-US', {
                          weekday: 'short',
                        })}
                      </p>

                      <p className="my-1 text-lg font-bold">
                        {date.getDate()}
                      </p>

                      <p
                        className={`text-[10px] ${
                          selected
                            ? 'text-white/70'
                            : 'text-[#858D83]'
                        }`}
                      >
                        {date.toLocaleDateString('en-US', {
                          month: 'short',
                        })}
                      </p>

                      <span
                        className={`mt-2 block text-[9px] ${
                          !available
                            ? 'text-[#B94D45]'
                            : selected
                              ? 'text-[#C6F36B]'
                              : 'text-[#52704C]'
                        }`}
                      >
                        {available ? 'Available' : 'Full'}
                      </span>
                    </button>
                  )
                })}
              </div>

            </div>

            {/* AVAILABLE HOURS */}
            <div className="mt-7">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-2">
                  <Clock3
                    size={17}
                    className="text-[#52704C]"
                  />

                  <h3 className="text-sm font-bold text-[#17251D]">
                    Available Hours
                  </h3>
                </div>

                <div className="flex flex-wrap gap-3 text-[10px]">
                  <span className="flex items-center gap-1 text-[#52704C]">
                    <span className="h-2 w-2 rounded-full bg-[#5A9B65]" />
                    Available
                  </span>

                  <span className="flex items-center gap-1 text-[#B94D45]">
                    <span className="h-2 w-2 rounded-full bg-[#D85A50]" />
                    Booked
                  </span>

                  <span className="flex items-center gap-1 text-[#304D38]">
                    <span className="h-2 w-2 rounded-full bg-[#304D38]" />
                    Selected
                  </span>
                </div>

              </div>

              <p className="mt-2 text-xs text-[#858D83]">
                {dates[selectedDate].toLocaleDateString('en-US', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>

              {/* TIME SLOT GRID */}
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                {slots.map((slot) => {
                  const available = isSlotAvailable(slot)
                  const selected = selectedSlots.includes(slot)

                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={!available}
                      onClick={() => handleSlotClick(slot)}
                      className={`rounded-lg border px-2 py-3 text-center transition ${
                        !available
                          ? 'cursor-not-allowed border-[#F0D8D5] bg-[#FAEEEC] text-[#B94D45]'
                          : selected
                            ? 'border-[#304D38] bg-[#304D38] text-white'
                            : 'border-[#E1E5DC] text-[#17251D] hover:border-[#52704C] hover:bg-[#E8EEE5]'
                      }`}
                    >
                      <p className="text-xs font-bold">
                        {slot}
                      </p>

                      <p
                        className={`mt-1 text-[9px] ${
                          !available
                            ? 'text-[#C65B51]'
                            : selected
                              ? 'text-[#C6F36B]'
                              : 'text-[#858D83]'
                        }`}
                      >
                        {!available
                          ? 'Booked'
                          : selected
                            ? 'Selected'
                            : 'Available'}
                      </p>
                    </button>
                  )
                })}
              </div>

              <p className="mt-3 text-[11px] text-[#858D83]">
                Operating hours: 07:00 – 00:00
              </p>

              <p className="mt-1 text-[11px] text-[#858D83]">
                Select consecutive available hours for your rental.
              </p>

            </div>

          </section>
        </div>

        {/* BOOKING SUMMARY */}
        <section className="mt-10 border-y border-[#DDE1D8] py-6">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <p className="text-xs font-bold tracking-widest text-[#52704C]">
                BOOKING SUMMARY
              </p>

              {selectedSlots.length > 0 ? (
                <>
                  <p className="mt-2 font-['Space_Grotesk'] text-xl font-bold text-[#17251D]">
                    {selectedSlots.length} Selected Hour
                    {selectedSlots.length > 1 ? 's' : ''}
                  </p>

                  <p className="mt-1 text-sm text-[#858D83]">
                    {dates[selectedDate].toLocaleDateString('en-US', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                    {' · '}
                    {firstSelected} – {selectedEndTime}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-[#858D83]">
                  Select your available hours to continue.
                </p>
              )}
            </div>

            <div className="sm:text-right">
              <p className="text-xs text-[#858D83]">
                Estimated Total
              </p>

              <p className="mt-1 font-['Space_Grotesk'] text-2xl font-bold text-[#304D38]">
                Rp{totalPrice.toLocaleString('id-ID')}
              </p>
            </div>

          </div>
        </section>

        {/* CONFIRMATION BUTTON */}
        <div className="mt-6 flex flex-col items-center">

          <button
            type="button"
            disabled={selectedSlots.length === 0}
            onClick={handleConfirmBooking}
            className="flex w-full items-center justify-center gap-3 rounded-full bg-[#17251D] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#304D38] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:min-w-[280px]"
          >
            Confirm Booking
            <ArrowUpRight size={18} />
          </button>

          <p className="mt-3 text-xs text-[#858D83]">
            Please review your selected schedule before continuing.
          </p>

        </div>

      </div>
    </main>
  )
}

export default BikeDetail
