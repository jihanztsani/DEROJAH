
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
import logo from '../../assets/logo hitam.png'

// Jam operasional: pukul 07.00 sampai 00.00
const openingHour = 7
const closingHour = 24

// Simulasi jadwal yang sudah dipesan.
const bookedSlotsByDay = {
  0: ['09:00', '14:00', '18:00'],
  1: ['08:00', '10:00', '14:00', '19:00'],
  2: ['07:00', '11:00', '15:00', '20:00'],
  3: ['09:00', '12:00', '16:00', '21:00'],
  4: ['08:00', '13:00', '17:00', '22:00'],
  5: ['10:00', '14:00', '18:00', '23:00'],
  6: ['07:00', '11:00', '15:00', '19:00'],
}

// Format jam, termasuk 00.00 untuk tengah malam
const formatTime = (hour) =>
  `${String(hour % 24).padStart(2, '0')}:00`

// Format tanggal YYYY-MM-DD lokal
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

  // Slot penyewaan dari pukul 07.00 sampai 23.00
  const slots = Array.from(
    { length: closingHour - openingHour },
    (_, index) => formatTime(openingHour + index),
  )

  const bookedSlots = bookedSlotsByDay[selectedDate] || []

  const isSlotAvailable = (time) =>
    !bookedSlots.includes(time)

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

  // Memilih slot jam secara berurutan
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

    // Menghapus pilihan dari bagian awal atau akhir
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

    // Menambahkan slot yang bersebelahan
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

      const hasBookedSlot = nextSlots.some(
        (item) => !isSlotAvailable(item),
      )

      if (!hasBookedSlot) {
        setSelectedSlots(nextSlots)
      }

      return
    }

    // Pilihan jam tidak berurutan akan mengganti pilihan sebelumnya
    setSelectedSlots([slot])
  }

  // Menghitung total harga berdasarkan jumlah jam
  const totalPrice = selectedSlots.length * (bike?.price || 0)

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

  // Melanjutkan ke halaman konfirmasi pemesanan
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
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F5F5F5] px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E5E5E5] text-[#333333]">
          <Bike size={30} />
        </div>

        <h1 className="mt-5 text-3xl font-bold text-[#111111]">
          Sepeda Tidak Ditemukan
        </h1>

        <p className="mt-3 text-sm text-[#777777]">
          Sepeda yang kamu cari tidak tersedia.
        </p>

        <Link
          to="/bikes"
          className="mt-6 rounded-full bg-[#111111] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#333333]"
        >
          Kembali ke Pilihan Sepeda
        </Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#F5F5F5]">

      {/* BAGIAN ATAS */}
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
            to="/bikes"
            className="flex items-center gap-2 text-sm text-white/70 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Kembali ke Pilihan Sepeda
          </Link>

        </div>
      </header>

      {/* KONTEN UTAMA */}
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10 lg:py-14">

        {/* TATA LETAK DUA KOLOM */}
        <div className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">

          {/* KOLOM KIRI: INFORMASI SEPEDA */}
          <section>

            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#EAEAEA]">
              <img
                src={bike.image}
                alt={bike.name}
                className="h-full w-full object-cover"
              />

              <span className="absolute bottom-4 left-4 rounded-full bg-[#111111] px-4 py-2 text-[10px] font-bold tracking-widest text-white">
                {bike.tag}
              </span>
            </div>

            <div className="mt-6">

              <p className="text-xs font-bold tracking-[0.2em] text-[#777777]">
                {bike.category}
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
                {bike.name}
                <span className="text-[#999999]">.</span>
              </h1>

              <p className="mt-3 max-w-md text-sm leading-7 text-[#777777]">
                {bike.description}
              </p>

              <div className="mt-5 border-t border-[#DDDDDD] pt-5">
                <p className="text-xs text-[#888888]">
                  Harga Sewa
                </p>

                <p className="mt-1 text-2xl font-bold text-[#111111]">
                  Rp{bike.price.toLocaleString('id-ID')}

                  <span className="ml-2 text-xs font-normal text-[#888888]">
                    / jam
                  </span>
                </p>
              </div>

            </div>
          </section>

          {/* KOLOM KANAN: KETERSEDIAAN */}
          <section>

            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#777777]">
                PEMESANAN
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#111111]">
                Pilih Tanggal dan Jam
              </h2>

              <p className="mt-2 text-sm text-[#888888]">
                Pilih tanggal penyewaan dan jam yang masih tersedia.
              </p>
            </div>

            {/* PILIH TANGGAL */}
            <div className="mt-7">

              <div className="mb-3 flex items-center gap-2">
                <CalendarDays
                  size={17}
                  className="text-[#444444]"
                />

                <h3 className="text-sm font-bold text-[#111111]">
                  Pilih Tanggal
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
                          ? 'cursor-not-allowed border-[#E5E5E5] bg-[#EEEEEE] text-[#AAAAAA] opacity-70'
                          : selected
                            ? 'border-[#111111] bg-[#111111] text-white'
                            : 'border-[#DDDDDD] bg-white text-[#222222] hover:border-[#111111]'
                      }`}
                    >
                      <p
                        className={`text-[10px] ${
                          selected ? 'text-white/60' : 'text-[#888888]'
                        }`}
                      >
                        {date.toLocaleDateString('id-ID', {
                          weekday: 'short',
                        })}
                      </p>

                      <p className="my-1 text-lg font-bold">
                        {date.getDate()}
                      </p>

                      <p
                        className={`text-[10px] ${
                          selected ? 'text-white/60' : 'text-[#888888]'
                        }`}
                      >
                        {date.toLocaleDateString('id-ID', {
                          month: 'short',
                        })}
                      </p>

                      <span
                        className={`mt-2 block text-[9px] ${
                          !available
                            ? 'text-[#999999]'
                            : selected
                              ? 'text-white'
                              : 'text-[#666666]'
                        }`}
                      >
                        {available ? 'Tersedia' : 'Penuh'}
                      </span>
                    </button>
                  )
                })}
              </div>

            </div>

            {/* PILIH JAM PENYEWAAN */}
            <div className="mt-7">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-2">
                  <Clock3
                    size={17}
                    className="text-[#444444]"
                  />

                  <h3 className="text-sm font-bold text-[#111111]">
                    Jam Tersedia
                  </h3>
                </div>

                <div className="flex flex-wrap gap-3 text-[10px]">
                  <span className="flex items-center gap-1 text-[#666666]">
                    <span className="h-2 w-2 rounded-full bg-[#BBBBBB]" />
                    Tersedia
                  </span>

                  <span className="flex items-center gap-1 text-[#888888]">
                    <span className="h-2 w-2 rounded-full bg-[#E0E0E0] ring-1 ring-[#CCCCCC]" />
                    Dipesan
                  </span>

                  <span className="flex items-center gap-1 text-[#111111]">
                    <span className="h-2 w-2 rounded-full bg-[#111111]" />
                    Dipilih
                  </span>
                </div>

              </div>

              <p className="mt-2 text-xs text-[#888888]">
                {dates[selectedDate].toLocaleDateString('id-ID', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>

              {/* DAFTAR SLOT JAM */}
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
                          ? 'cursor-not-allowed border-[#E5E5E5] bg-[#EEEEEE] text-[#AAAAAA]'
                          : selected
                            ? 'border-[#111111] bg-[#111111] text-white'
                            : 'border-[#DDDDDD] bg-white text-[#222222] hover:border-[#111111] hover:bg-[#F0F0F0]'
                      }`}
                    >
                      <p className="text-xs font-bold">
                        {slot}
                      </p>

                      <p
                        className={`mt-1 text-[9px] ${
                          !available
                            ? 'text-[#999999]'
                            : selected
                              ? 'text-white/70'
                              : 'text-[#888888]'
                        }`}
                      >
                        {!available
                          ? 'Dipesan'
                          : selected
                            ? 'Dipilih'
                            : 'Tersedia'}
                      </p>
                    </button>
                  )
                })}
              </div>

              <p className="mt-3 text-[11px] text-[#888888]">
                Jam operasional: 07.00–00.00 WIB
              </p>

              <p className="mt-1 text-[11px] text-[#888888]">
                Pilih jam penyewaan yang berurutan dan masih tersedia.
              </p>

            </div>

          </section>
        </div>

        {/* RINGKASAN PEMESANAN */}
        <section className="mt-10 border-y border-[#DDDDDD] py-6">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <p className="text-xs font-bold tracking-widest text-[#777777]">
                RINGKASAN PEMESANAN
              </p>

              {selectedSlots.length > 0 ? (
                <>
                  <p className="mt-2 text-xl font-bold text-[#111111]">
                    {selectedSlots.length} Jam Dipilih
                  </p>

                  <p className="mt-1 text-sm text-[#888888]">
                    {dates[selectedDate].toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                    {' · '}
                    {firstSelected} – {selectedEndTime}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-[#888888]">
                  Pilih jam yang tersedia untuk melanjutkan.
                </p>
              )}
            </div>

            <div className="sm:text-right">
              <p className="text-xs text-[#888888]">
                Perkiraan Total Biaya
              </p>

              <p className="mt-1 text-2xl font-bold text-[#111111]">
                Rp{totalPrice.toLocaleString('id-ID')}
              </p>
            </div>

          </div>
        </section>

        {/* TOMBOL KONFIRMASI */}
        <div className="mt-6 flex flex-col items-center">

          <button
            type="button"
            disabled={selectedSlots.length === 0}
            onClick={handleConfirmBooking}
            className="flex w-full items-center justify-center gap-3 rounded-full bg-[#111111] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:min-w-[280px]"
          >
            Lanjutkan Pemesanan
            <ArrowUpRight size={18} />
          </button>

          <p className="mt-3 text-xs text-[#888888]">
            Periksa kembali jadwal yang kamu pilih sebelum melanjutkan.
          </p>

        </div>

      </div>
    </main>
  )
}

export default BikeDetail
