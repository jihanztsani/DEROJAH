
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Bike,
  CalendarDays,
  Clock3,
  Minus,
  Plus,
  ShoppingBag,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'
import logo from '../../assets/logo hitam.png'

const openingHour = 7
const closingHour = 24

const formatTime = (hour) =>
  `${String(hour % 24).padStart(2, '0')}:00`

const formatDateKey = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const formatRupiah = (amount) =>
  `Rp${Number(amount || 0).toLocaleString('id-ID')}`

const getRentalDayType = (dateString) => {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(year, month - 1, day)

  return date.getDay() === 0 || date.getDay() === 6
    ? 'weekend'
    : 'weekday'
}

const addHoursToDate = (dateString, hour, duration) => {
  const [year, month, day] = dateString.split('-').map(Number)

  const date = new Date(year, month - 1, day, hour)
  date.setHours(date.getHours() + duration)

  return date
}

const formatDateTime = (date) => {
  const dateText = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const timeText = `${String(date.getHours()).padStart(2, '0')}:${String(
    date.getMinutes(),
  ).padStart(2, '0')}`

  return `${dateText}, ${timeText}`
}

function BikeDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()

  const [bikeRows, setBikeRows] = useState([])
  const [rates, setRates] = useState([])
  const [cart, setCart] = useState({})

  const [loadingBikes, setLoadingBikes] = useState(true)
  const [loadingRates, setLoadingRates] = useState(true)

  const [bikeError, setBikeError] = useState('')
  const [rateError, setRateError] = useState('')

  const [dates] = useState(() =>
    Array.from({ length: 7 }, (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() + index)
      return date
    }),
  )

  const [selectedDate, setSelectedDate] = useState(() =>
    formatDateKey(new Date()),
  )

  const [selectedStartHour, setSelectedStartHour] = useState(7)
  const [durationHours, setDurationHours] = useState(1)

  const [availability, setAvailability] = useState([])
  const [loadingAvailability, setLoadingAvailability] = useState(false)
  const [availabilityError, setAvailabilityError] = useState('')

  // =========================================
  // AMBIL KATEGORI SEPEDA DARI SUPABASE
  // =========================================

  useEffect(() => {
    let active = true

    const fetchBikes = async () => {
      setLoadingBikes(true)
      setBikeError('')

      const { data, error } = await supabase
        .from('bikes')
        .select(`
          id,
          name,
          slug,
          description,
          image_url,
          is_active
        `)
        .eq('is_active', true)
        .order('sort_order', { ascending: true })

      if (!active) return

      if (error) {
        setBikeError(error.message)
        setBikeRows([])
      } else {
        setBikeRows(data || [])
      }

      setLoadingBikes(false)
    }

    fetchBikes()

    return () => {
      active = false
    }
  }, [])

  // =========================================
  // AMBIL TARIF DARI RENTAL_RATES
  // =========================================

  useEffect(() => {
    let active = true

    const fetchRates = async () => {
      setLoadingRates(true)
      setRateError('')

      const { data, error } = await supabase
        .from('rental_rates')
        .select(`
          duration_hours,
          duration_label,
          weekday_price,
          weekend_price,
          is_active,
          sort_order
        `)
        .eq('is_active', true)
        .order('sort_order', { ascending: true })

      if (!active) return

      if (error) {
        setRateError(error.message)
        setRates([])
      } else {
        setRates(data || [])
      }

      setLoadingRates(false)
    }

    fetchRates()

    return () => {
      active = false
    }
  }, [])

  const currentBike = bikeRows.find(
    (item) => item.slug === slug,
  )

  // =========================================
  // MASUKKAN KATEGORI YANG DIBUKA KE KERANJANG
  // =========================================

  useEffect(() => {
    if (!currentBike) return

    setCart((previous) => {
      if (previous[currentBike.id]) return previous

      return {
        ...previous,
        [currentBike.id]: 1,
      }
    })
  }, [currentBike])

  // =========================================
  // JENIS HARI DAN TARIF
  // =========================================

  const dayType = getRentalDayType(selectedDate)

  const startHours = useMemo(
    () =>
      Array.from(
        { length: closingHour - openingHour },
        (_, index) => openingHour + index,
      ),
    [],
  )

  const isPastTime = (hour) => {
    if (selectedDate !== formatDateKey(new Date())) {
      return false
    }

    const selectedDateTime = new Date()
    selectedDateTime.setHours(hour, 0, 0, 0)

    return selectedDateTime <= new Date()
  }

  // Jam mulai yang masih dapat dipilih.
  const availableStartHours = startHours.filter(
    (hour) => !isPastTime(hour),
  )

  // =========================================
  // FILTER DURASI BERDASARKAN JAM OPERASIONAL
  // =========================================

  const availableRates = useMemo(() => {
    return rates.filter((rate) => {
      const duration = Number(rate.duration_hours)

      // Sewa satu hari selalu 24 jam penuh.
      if (duration === 24) return true

      // Durasi 1-5 jam harus selesai maksimal pukul 00.00.
      return selectedStartHour + duration <= closingHour
    })
  }, [rates, selectedStartHour])

  // Jika jam mulai berubah dan durasi tidak lagi valid,
  // otomatis pilih durasi yang masih tersedia.
  useEffect(() => {
    if (loadingRates || availableRates.length === 0) return

    const currentDurationAvailable = availableRates.some(
      (rate) => Number(rate.duration_hours) === durationHours,
    )

    if (!currentDurationAvailable) {
      setDurationHours(
        Number(availableRates[0].duration_hours),
      )
    }
  }, [availableRates, durationHours, loadingRates])

  // Jika jam mulai hari ini sudah lewat,
  // pilih jam pertama yang masih tersedia.
  useEffect(() => {
    if (availableStartHours.length === 0) return

    if (!availableStartHours.includes(selectedStartHour)) {
      setSelectedStartHour(availableStartHours[0])
    }
  }, [selectedDate, selectedStartHour])

  const selectedRate = rates.find(
    (rate) => Number(rate.duration_hours) === durationHours,
  )

  const rentalPrice = selectedRate
    ? Number(
        dayType === 'weekend'
          ? selectedRate.weekend_price
          : selectedRate.weekday_price,
      )
    : 0

  // =========================================
  // HITUNG WAKTU SELESAI
  // =========================================

  const endDateTime = addHoursToDate(
    selectedDate,
    selectedStartHour,
    durationHours,
  )

  // =========================================
  // CEK KETERSEDIAAN DARI DATABASE
  // =========================================

  useEffect(() => {
    let active = true

    const fetchAvailability = async () => {
      setLoadingAvailability(true)
      setAvailabilityError('')
      setAvailability([])

      if (isPastTime(selectedStartHour)) {
        setAvailabilityError(
          'Waktu mulai sudah lewat. Silakan pilih jam lain.',
        )
        setLoadingAvailability(false)
        return
      }

      const { data, error } = await supabase.rpc(
        'get_bike_availability',
        {
          p_rental_date: selectedDate,
          p_start_time: formatTime(selectedStartHour),
          p_duration_hours: durationHours,
        },
      )

      if (!active) return

      if (error) {
        setAvailabilityError(error.message)
        setAvailability([])
      } else {
        setAvailability(Array.isArray(data) ? data : [])
      }

      setLoadingAvailability(false)
    }

    fetchAvailability()

    return () => {
      active = false
    }
  }, [selectedDate, selectedStartHour, durationHours])

  const getAvailableCount = (bikeId) => {
    const item = availability.find(
      (entry) => entry.id === bikeId,
    )

    return Number(item?.available_count || 0)
  }

  // =========================================
  // KERANJANG SEWA
  // =========================================

  const cartItems = bikeRows
    .filter((bike) => Number(cart[bike.id] || 0) > 0)
    .map((bike) => {
      const quantity = Number(cart[bike.id])
      const subtotal = quantity * rentalPrice

      return {
        bike_id: bike.id,
        slug: bike.slug,
        name: bike.name,
        quantity,
        unit_price: rentalPrice,
        subtotal,
      }
    })

  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  )

  // Nilai ini hanya estimasi tampilan.
  // Total final akan dihitung ulang oleh create_booking.
  const estimatedTotal = cartItems.reduce(
    (total, item) => total + item.subtotal,
    0,
  )

  const estimatedDp = Math.ceil(estimatedTotal * 0.5)

  const estimatedRemaining = estimatedTotal - estimatedDp

  const hasEnoughStock = cartItems.every(
    (item) =>
      getAvailableCount(item.bike_id) >= item.quantity,
  )

  const canSelectCurrentSchedule =
    availableStartHours.includes(selectedStartHour)

  // =========================================
  // GANTI TANGGAL
  // =========================================

  const handleDateChange = (date) => {
    setSelectedDate(date)
  }

  // =========================================
  // GANTI JAM MULAI
  // =========================================

  const handleStartTimeChange = (hour) => {
    if (isPastTime(hour)) return

    setSelectedStartHour(hour)
  }

  // =========================================
  // GANTI DURASI
  // =========================================

  const handleDurationChange = (value) => {
    const nextDuration = Number(value)

    const isAvailable = availableRates.some(
      (rate) => Number(rate.duration_hours) === nextDuration,
    )

    if (!isAvailable) return

    setDurationHours(nextDuration)
  }

  // =========================================
  // TAMBAH / KURANGI JUMLAH SEPEDA
  // =========================================

  const handleQuantityChange = (bikeId, change) => {
    if (loadingAvailability || availabilityError) return

    const currentQuantity = Number(cart[bikeId] || 0)
    const nextQuantity = currentQuantity + change
    const availableCount = getAvailableCount(bikeId)

    if (nextQuantity < 0) return
    if (nextQuantity > availableCount) return

    setCart((previous) => {
      const updated = { ...previous }

      if (nextQuantity === 0) {
        delete updated[bikeId]
      } else {
        updated[bikeId] = nextQuantity
      }

      return updated
    })
  }

  // =========================================
  // LANJUT KE HALAMAN BOOKING
  // =========================================

  const handleConfirmBooking = () => {
    if (
      cartItems.length === 0 ||
      loadingAvailability ||
      loadingRates ||
      rateError ||
      !selectedRate ||
      !canSelectCurrentSchedule ||
      availabilityError ||
      !hasEnoughStock
    ) {
      return
    }

    navigate('/booking', {
      state: {
        items: cartItems.map((item) => ({
          bike_id: item.bike_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
        })),

        date: selectedDate,
        startTime: formatTime(selectedStartHour),
        endTime: formatTime(endDateTime.getHours()),
        endDate: formatDateKey(endDateTime),

        durationHours,

        // Hanya estimasi untuk tampilan.
        estimatedTotal,
        estimatedDp,
        estimatedRemaining,

        dayType,
      },
    })
  }

  // =========================================
  // LOADING KATEGORI
  // =========================================

  if (loadingBikes) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5]">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-[#555555]"
            size={28}
          />

          <p className="mt-4 text-sm text-[#777777]">
            Memuat informasi sepeda...
          </p>
        </div>
      </main>
    )
  }

  // =========================================
  // ERROR KATEGORI
  // =========================================

  if (bikeError) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F5F5F5] px-6 text-center">
        <AlertCircle size={32} className="text-red-600" />

        <h1 className="mt-5 text-2xl font-bold text-[#111111]">
          Gagal Memuat Sepeda
        </h1>

        <p className="mt-3 max-w-md text-sm text-[#777777]">
          {bikeError}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 rounded-full bg-[#111111] px-6 py-3 text-sm font-bold text-white"
        >
          Coba Lagi
        </button>
      </main>
    )
  }

  // =========================================
  // KATEGORI TIDAK DITEMUKAN
  // =========================================

  if (!currentBike) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F5F5F5] px-6 text-center">
        <Bike size={32} />

        <h1 className="mt-5 text-3xl font-bold text-[#111111]">
          Sepeda Tidak Ditemukan
        </h1>

        <p className="mt-3 text-sm text-[#777777]">
          Sepeda ini tidak tersedia atau sudah tidak aktif.
        </p>

        <Link
          to="/bikes"
          className="mt-6 rounded-full bg-[#111111] px-6 py-3 text-sm font-bold text-white"
        >
          Kembali ke Pilihan Sepeda
        </Link>
      </main>
    )
  }

  // =========================================
  // TAMPILAN UTAMA
  // =========================================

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
            to="/bikes"
            className="flex items-center gap-2 text-sm text-white/70 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Kembali ke Pilihan Sepeda
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10 lg:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">

          {/* INFORMASI SEPEDA */}
          <section>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#EAEAEA]">
              {currentBike.image_url ? (
                <img
                  src={currentBike.image_url}
                  alt={currentBike.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-[#999999]">
                  <Bike size={48} />

                  <p className="mt-3 text-xs">
                    Foto sepeda belum tersedia
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6">
              <p className="text-xs font-bold tracking-[0.2em] text-[#777777]">
                KATEGORI SEPEDA
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
                {currentBike.name}
                <span className="text-[#999999]">.</span>
              </h1>

              {currentBike.description && (
                <p className="mt-3 max-w-md text-sm leading-7 text-[#777777]">
                  {currentBike.description}
                </p>
              )}

              <div className="mt-6 border-t border-[#DDDDDD] pt-5">
                <p className="text-xs text-[#888888]">
                  Tarif Penyewaan
                </p>

                {loadingRates ? (
                  <p className="mt-2 text-sm text-[#888888]">
                    Memuat tarif...
                  </p>
                ) : rateError ? (
                  <p className="mt-2 text-sm text-red-600">
                    Tarif tidak dapat dimuat.
                  </p>
                ) : selectedRate ? (
                  <>
                    <p className="mt-1 text-2xl font-bold text-[#111111]">
                      {formatRupiah(rentalPrice)}
                    </p>

                    <p className="mt-1 text-xs text-[#888888]">
                      Tarif {dayType === 'weekend' ? 'weekend' : 'weekday'}
                      {' · '}
                      {selectedRate.duration_label}
                      {' · per unit sepeda'}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-[#888888]">
                    Tarif untuk durasi ini belum tersedia.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* PEMESANAN */}
          <section>
            <p className="text-xs font-bold tracking-[0.2em] text-[#777777]">
              PEMESANAN
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#111111]">
              Atur Penyewaan
            </h2>

            <p className="mt-2 text-sm text-[#888888]">
              Pilih sepeda, tanggal, waktu, dan durasi penyewaan.
            </p>

            {/* PILIH KATEGORI SEPEDA */}
            <div className="mt-7">
              <div className="flex items-center gap-2">
                <ShoppingBag size={17} />

                <h3 className="text-sm font-bold text-[#111111]">
                  Pilihan Sepeda
                </h3>
              </div>

              <p className="mt-2 text-xs text-[#888888]">
                Kamu bisa menyewa beberapa jenis sepeda dalam satu pemesanan.
              </p>

              <div className="mt-4 space-y-3">
                {bikeRows.map((item) => {
                  const quantity = Number(cart[item.id] || 0)
                  const available = getAvailableCount(item.id)
                  const selected = quantity > 0

                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 rounded-lg border p-3 transition ${
                        selected
                          ? 'border-[#111111] bg-white'
                          : 'border-[#DDDDDD] bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#111111]">
                          {item.name}
                        </p>

                        <p className="mt-1 text-xs text-[#777777]">
                          {loadingRates
                            ? 'Memuat tarif...'
                            : selectedRate
                              ? formatRupiah(rentalPrice)
                              : 'Tarif belum tersedia'}
                          {' / '}
                          {durationHours === 24 ? 'hari' : 'durasi'}
                        </p>

                        <p className="mt-1 text-[10px] text-[#888888]">
                          {loadingAvailability
                            ? 'Memeriksa ketersediaan...'
                            : availabilityError
                              ? 'Ketersediaan belum diketahui'
                              : `${available} unit tersedia pada jadwal ini`}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleQuantityChange(item.id, -1)
                          }
                          disabled={
                            quantity === 0 ||
                            loadingAvailability ||
                            Boolean(availabilityError)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDDDDD] disabled:opacity-30"
                        >
                          <Minus size={14} />
                        </button>

                        <span className="w-4 text-center text-sm font-bold">
                          {quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            handleQuantityChange(item.id, 1)
                          }
                          disabled={
                            loadingAvailability ||
                            Boolean(availabilityError) ||
                            quantity >= available
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-white disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* PILIH TANGGAL */}
            <div className="mt-8">
              <div className="mb-3 flex items-center gap-2">
                <CalendarDays size={17} />

                <h3 className="text-sm font-bold text-[#111111]">
                  Pilih Tanggal
                </h3>
              </div>

              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {dates.map((date) => {
                  const dateKey = formatDateKey(date)
                  const selected = selectedDate === dateKey

                  return (
                    <button
                      key={dateKey}
                      type="button"
                      onClick={() => handleDateChange(dateKey)}
                      className={`rounded-lg border px-1 py-3 text-center transition ${
                        selected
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
                    </button>
                  )
                })}
              </div>

              <p className="mt-3 text-xs text-[#888888]">
                Jenis tarif:{' '}
                <span className="font-semibold text-[#333333]">
                  {dayType === 'weekend' ? 'Weekend' : 'Weekday'}
                </span>
              </p>
            </div>

            {/* PILIH JAM MULAI */}
            <div className="mt-7">
              <div className="flex items-center gap-2">
                <Clock3 size={17} />

                <h3 className="text-sm font-bold text-[#111111]">
                  Jam Mulai
                </h3>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                {startHours.map((hour) => {
                  const selected = selectedStartHour === hour
                  const disabled = isPastTime(hour)

                  return (
                    <button
                      key={hour}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleStartTimeChange(hour)}
                      className={`rounded-lg border px-2 py-3 text-center transition ${
                        disabled
                          ? 'cursor-not-allowed border-[#E5E5E5] bg-[#EEEEEE] text-[#AAAAAA]'
                          : selected
                            ? 'border-[#111111] bg-[#111111] text-white'
                            : 'border-[#DDDDDD] bg-white text-[#222222] hover:border-[#111111]'
                      }`}
                    >
                      <p className="text-xs font-bold">
                        {formatTime(hour)}
                      </p>
                    </button>
                  )
                })}
              </div>

              {availableStartHours.length === 0 && (
                <p className="mt-3 text-xs text-red-600">
                  Tidak ada jam mulai yang tersedia untuk hari ini.
                  Silakan pilih tanggal berikutnya.
                </p>
              )}

              <p className="mt-3 text-[11px] text-[#888888]">
                Jam operasional pengambilan: 07.00–00.00 WIB.
              </p>
            </div>

            {/* PILIH DURASI */}
            <div className="mt-7">
              <h3 className="text-sm font-bold text-[#111111]">
                Durasi Penyewaan
              </h3>

              {loadingRates ? (
                <p className="mt-3 text-sm text-[#888888]">
                  Memuat pilihan durasi...
                </p>
              ) : rateError ? (
                <p className="mt-3 text-sm text-red-600">
                  Gagal memuat tarif: {rateError}
                </p>
              ) : (
                <select
                  value={durationHours}
                  onChange={(event) =>
                    handleDurationChange(event.target.value)
                  }
                  disabled={availableRates.length === 0}
                  className="mt-3 w-full rounded-lg border border-[#DDDDDD] bg-white px-4 py-3 text-sm text-[#222222] outline-none focus:border-[#111111] disabled:opacity-50"
                >
                  {availableRates.map((rate) => (
                    <option
                      key={rate.duration_hours}
                      value={rate.duration_hours}
                    >
                      {rate.duration_label}
                      {' — '}
                      {formatRupiah(
                        dayType === 'weekend'
                          ? rate.weekend_price
                          : rate.weekday_price,
                      )}
                    </option>
                  ))}
                </select>
              )}

              <p className="mt-2 text-xs text-[#888888]">
                Waktu selesai: {formatDateTime(endDateTime)}
              </p>

              {durationHours === 24 && (
                <p className="mt-1 text-xs text-[#777777]">
                  Durasi 1 hari dihitung 24 jam penuh sejak waktu pengambilan.
                </p>
              )}
            </div>

            {/* STATUS KETERSEDIAAN */}
            <div className="mt-6 border-t border-[#DDDDDD] pt-5">
              {loadingAvailability ? (
                <div className="flex items-center gap-2 text-sm text-[#777777]">
                  <RefreshCw size={15} className="animate-spin" />
                  Memeriksa ketersediaan sepeda...
                </div>
              ) : availabilityError ? (
                <div className="flex items-start gap-2 text-sm text-red-600">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />

                  <p>{availabilityError}</p>
                </div>
              ) : cartItems.length > 0 && !hasEnoughStock ? (
                <p className="text-sm text-red-600">
                  Jumlah sepeda yang dipilih melebihi stok yang tersedia pada jadwal ini.
                </p>
              ) : (
                <p className="text-sm text-[#555555]">
                  {cartItems.length > 0
                    ? 'Sepeda yang dipilih tersedia pada jadwal ini.'
                    : 'Tambahkan sepeda untuk melanjutkan pemesanan.'}
                </p>
              )}
            </div>
          </section>
        </div>

        {/* RINGKASAN PEMESANAN */}
        <section className="mt-10 border-y border-[#DDDDDD] py-6">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#777777]">
              RINGKASAN PEMESANAN
            </p>

            {cartItems.length > 0 ? (
              <div className="mt-4 space-y-3">
                {cartItems.map((item) => (
                  <div
                    key={item.bike_id}
                    className="flex justify-between gap-4 text-sm"
                  >
                    <span className="text-[#555555]">
                      {item.name} × {item.quantity}
                    </span>

                    <span className="font-semibold text-[#111111]">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#888888]">
                Belum ada sepeda yang dipilih.
              </p>
            )}

            <div className="mt-5 flex flex-col justify-between gap-4 border-t border-[#DDDDDD] pt-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-bold text-[#111111]">
                  {totalQuantity} Unit Sepeda ·{' '}
                  {durationHours === 24 ? '1 Hari' : `${durationHours} Jam`}
                </p>

                <p className="mt-1 text-sm text-[#888888]">
                  {selectedDate} · {formatTime(selectedStartHour)}
                  {' – '}
                  {formatDateTime(endDateTime)}
                </p>
              </div>

              <div className="sm:text-right">
                <p className="text-xs text-[#888888]">
                  Estimasi Total Biaya
                </p>

                <p className="mt-1 text-2xl font-bold text-[#111111]">
                  {formatRupiah(estimatedTotal)}
                </p>

                <p className="mt-1 text-xs text-[#777777]">
                  Estimasi DP 50%: {formatRupiah(estimatedDp)}
                </p>

                <p className="mt-1 text-xs text-[#777777]">
                  Estimasi sisa pembayaran: {formatRupiah(estimatedRemaining)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* KONFIRMASI */}
        <div className="mt-6 flex flex-col items-center">
          <button
            type="button"
            disabled={
              cartItems.length === 0 ||
              loadingAvailability ||
              loadingRates ||
              Boolean(rateError) ||
              !selectedRate ||
              !canSelectCurrentSchedule ||
              Boolean(availabilityError) ||
              !hasEnoughStock
            }
            onClick={handleConfirmBooking}
            className="flex w-full items-center justify-center gap-3 rounded-full bg-[#111111] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:min-w-[280px]"
          >
            Lanjutkan Pemesanan
            <ArrowUpRight size={18} />
          </button>

          <p className="mt-3 text-xs text-[#888888]">
            Harga final dan ketersediaan akan divalidasi kembali oleh server.
          </p>
        </div>
      </div>
    </main>
  )
}

export default BikeDetail
