
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bike,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'
import logo from '../../assets/logo hitam.png'

const OPENING_HOUR = 6
const CLOSING_HOUR = 22

const formatRupiah = (amount) =>
  `Rp${Number(amount || 0).toLocaleString('id-ID')}`

const formatDateKey = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const formatDate = (date) =>
  new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)

const formatTime = (hour) => `${String(hour).padStart(2, '0')}:00`

const getTodayDateKey = () => formatDateKey(new Date())

const getEndDateTime = (date, startTime, duration) => {
  const [hour, minute] = startTime.split(':').map(Number)
  const result = new Date(`${date}T00:00:00`)
  result.setHours(hour + duration, minute, 0, 0)
  return result
}

const getAvailableStartHours = () =>
  Array.from(
    { length: CLOSING_HOUR - OPENING_HOUR },
    (_, index) => OPENING_HOUR + index,
  )

const getRentalDayType = (date) => {
  if (!date) return null
  const day = new Date(`${date}T12:00:00`).getDay()
  return day === 0 || day === 6 ? 'weekend' : 'weekday'
}

function BikeDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()

  const [bikes, setBikes] = useState([])
  const [currentBike, setCurrentBike] = useState(null)

  const [rates, setRates] = useState([])
  const [ratesLoading, setRatesLoading] = useState(true)
  const [ratesError, setRatesError] = useState('')

  const [selectedDate, setSelectedDate] = useState(getTodayDateKey())
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

  const [selectedTime, setSelectedTime] = useState('')
  const [selectedEndTime, setSelectedEndTime] = useState('')
  const [selectedHours, setSelectedHours] = useState([])
  const [selectedBikes, setSelectedBikes] = useState([])

  const [availability, setAvailability] = useState([])
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  const [availabilityError, setAvailabilityError] = useState('')

  const [hourAvailability, setHourAvailability] = useState({})
  const [hourAvailabilityLoading, setHourAvailabilityLoading] = useState(false)
  const [hourAvailabilityError, setHourAvailabilityError] = useState('')
  const [hourAvailabilityRefresh, setHourAvailabilityRefresh] = useState(0)

  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const availableStartHours = useMemo(
    () => getAvailableStartHours(),
    [],
  )

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear()
    const month = calendarMonth.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells = Array(firstDay).fill(null)

    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(year, month, day))
    }

    while (cells.length < 42) cells.push(null)
    return cells
  }, [calendarMonth])

  const calendarMonthLabel = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(calendarMonth)

  const canChangeCalendarMonth = (offset) => {
    const targetMonth = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + offset,
      1,
    )

    const today = new Date()
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    return targetMonth >= currentMonth
  }

  // Mengambil sepeda aktif dari Supabase.
  const fetchInitialData = useCallback(async () => {
    setLoading(true)
    setPageError('')

    try {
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
        .order('name', { ascending: true })

      if (error) throw error

      const bikeData = data || []
      const foundBike = bikeData.find((bike) => bike.slug === slug)

      if (!foundBike) {
        setBikes([])
        setCurrentBike(null)
        setPageError('Sepeda tidak ditemukan atau sudah tidak aktif.')
        return
      }

      setBikes(bikeData)
      setCurrentBike(foundBike)
      setSelectedBikes([foundBike.id])
    } catch (error) {
      console.error('Gagal mengambil data sepeda:', error)
      setPageError(error.message || 'Gagal memuat informasi sepeda.')
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    fetchInitialData()
  }, [fetchInitialData])

  // Mengambil tarif aktif dari Supabase.
  const fetchRates = useCallback(async () => {
    setRatesLoading(true)
    setRatesError('')

    try {
      const { data, error } = await supabase
        .from('rental_rates')
        .select(`
          id,
          duration_hours,
          duration_label,
          weekday_price,
          weekend_price,
          is_active,
          sort_order
        `)
        .eq('is_active', true)
        .order('sort_order', { ascending: true })

      if (error) throw error

      const activeRates = (data || []).filter(
        (rate) =>
          Number(rate.duration_hours) > 0 &&
          Number(rate.weekday_price) >= 0 &&
          Number(rate.weekend_price) >= 0,
      )

      setRates(activeRates)

      if (!activeRates.some((rate) => Number(rate.duration_hours) === 1)) {
        setRatesError(
          'Tarif per jam belum tersedia. Tambahkan tarif durasi 1 jam di pengaturan tarif.',
        )
      }
    } catch (error) {
      console.error('Gagal mengambil tarif:', error)
      setRates([])
      setRatesError(error.message || 'Gagal memuat tarif penyewaan.')
    } finally {
      setRatesLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRates()
  }, [fetchRates])

  const selectedRate = useMemo(
    () => rates.find((rate) => Number(rate.duration_hours) === 1) || null,
    [rates],
  )

  const rentalDayType = useMemo(
    () => getRentalDayType(selectedDate),
    [selectedDate],
  )

  const hourlyPrice = useMemo(() => {
    if (!selectedRate || !rentalDayType) return 0

    return Number(
      rentalDayType === 'weekend'
        ? selectedRate.weekend_price
        : selectedRate.weekday_price,
    )
  }, [selectedRate, rentalDayType])

  const duration =
    selectedTime && selectedEndTime
      ? Number(selectedEndTime.slice(0, 2)) -
        Number(selectedTime.slice(0, 2))
      : 0

  const packageLabel = duration > 0 ? `${duration} jam` : ''
  const packagePrice = hourlyPrice * duration

  const isPastStartHour = useCallback(
    (hour) => {
      if (selectedDate !== getTodayDateKey()) return false

      const selectedDateTime = new Date(
        `${selectedDate}T${formatTime(hour)}:00`,
      )

      return selectedDateTime <= new Date()
    },
    [selectedDate],
  )

  // Reset pilihan jam ketika tanggal berubah.
  useEffect(() => {
    setSelectedHours([])
    setSelectedTime('')
    setSelectedEndTime('')
  }, [selectedDate])

  // Memeriksa ketersediaan seluruh sepeda untuk jadwal terpilih.
  const fetchAvailability = useCallback(async () => {
    if (
      ratesLoading ||
      !selectedRate ||
      !selectedDate ||
      !selectedTime ||
      !selectedEndTime ||
      duration <= 0
    ) {
      setAvailability([])
      setAvailabilityError('')
      return
    }

    setAvailabilityLoading(true)
    setAvailabilityError('')
    setAvailability([])

    try {
      const { data, error } = await supabase.rpc(
        'get_bike_availability',
        {
          p_rental_date: selectedDate,
          p_start_time: selectedTime,
          p_duration_hours: Number(duration),
        },
      )

      if (error) throw error
      setAvailability(data || [])
    } catch (error) {
      console.error('Gagal memeriksa ketersediaan:', error)
      setAvailability([])
      setAvailabilityError(
        error.message || 'Gagal memeriksa ketersediaan sepeda.',
      )
    } finally {
      setAvailabilityLoading(false)
    }
  }, [
    ratesLoading,
    selectedRate,
    selectedDate,
    selectedTime,
    selectedEndTime,
    duration,
  ])

  useEffect(() => {
    fetchAvailability()
  }, [fetchAvailability])

  // Memeriksa ketersediaan per jam melalui RPC Supabase.
  useEffect(() => {
    if (ratesLoading || !selectedRate || !selectedDate || !currentBike) {
      setHourAvailability({})
      setHourAvailabilityError('')
      setHourAvailabilityLoading(false)
      return
    }

    let cancelled = false

    const checkHours = async () => {
      setHourAvailabilityLoading(true)
      setHourAvailabilityError('')
      setHourAvailability({})

      try {
        const bikeIdsToCheck = selectedBikes.length
          ? selectedBikes
          : [currentBike.id]

        const results = await Promise.all(
          availableStartHours.map(async (hour) => {
            const { data, error } = await supabase.rpc(
              'get_bike_availability',
              {
                p_rental_date: selectedDate,
                p_start_time: formatTime(hour),
                p_duration_hours: 1,
              },
            )

            if (error) throw error

            const rows = data || []

            const available = bikeIdsToCheck.every((bikeId) => {
              const row = rows.find(
                (item) => String(item.id) === String(bikeId),
              )

              return row && Number(row.available_count) > 0
            })

            return [hour, available]
          }),
        )

        if (!cancelled) {
          setHourAvailability(Object.fromEntries(results))
        }
      } catch (error) {
        console.error('Gagal memeriksa ketersediaan jam:', error)

        if (!cancelled) {
          setHourAvailabilityError(
            error.message || 'Gagal memeriksa ketersediaan jam.',
          )
        }
      } finally {
        if (!cancelled) setHourAvailabilityLoading(false)
      }
    }

    checkHours()

    return () => {
      cancelled = true
    }
  }, [
    ratesLoading,
    selectedRate,
    selectedDate,
    currentBike,
    selectedBikes,
    availableStartHours,
    hourAvailabilityRefresh,
  ])

  // Jam yang dipilih harus berurutan.
  const toggleHour = (hour) => {
    if (
      (!selectedHours.includes(hour) && hourAvailability[hour] !== true) ||
      isPastStartHour(hour)
    ) {
      return
    }

    let next

    if (selectedHours.includes(hour)) {
      const min = Math.min(...selectedHours)
      const max = Math.max(...selectedHours)

      if (hour !== min && hour !== max) return
      next = selectedHours.filter((item) => item !== hour)
    } else if (!selectedHours.length) {
      next = [hour]
    } else {
      const min = Math.min(...selectedHours)
      const max = Math.max(...selectedHours)

      if (hour !== min - 1 && hour !== max + 1) return
      next = [...selectedHours, hour]
    }

    next.sort((a, b) => a - b)

    setSelectedHours(next)
    setSelectedTime(next.length ? formatTime(next[0]) : '')
    setSelectedEndTime(
      next.length ? formatTime(next[next.length - 1] + 1) : '',
    )
  }

  const getBikeAvailability = (bikeId) =>
    availability.find(
      (item) => String(item.id) === String(bikeId),
    )

  const isBikeAvailable = (bikeId) => {
    const item = getBikeAvailability(bikeId)
    if (!item) return null
    return Number(item.available_count) > 0
  }

  const toggleBike = (bike) => {
    if (isBikeAvailable(bike.id) !== true) return

    setSelectedBikes((previous) => {
      if (previous.includes(bike.id)) {
        return previous.filter((id) => id !== bike.id)
      }

      return [...previous, bike.id]
    })
  }

  const selectedBikeDetails = useMemo(
    () => bikes.filter((bike) => selectedBikes.includes(bike.id)),
    [bikes, selectedBikes],
  )

  const totalPrice = packagePrice * selectedBikeDetails.length
  const dpAmount = Math.ceil(totalPrice * 0.5)
  const remainingPayment = totalPrice - dpAmount

  const endDateTime =
    selectedTime && selectedEndTime
      ? getEndDateTime(selectedDate, selectedTime, Number(duration))
      : null

  const endTime = endDateTime
    ? `${String(endDateTime.getHours()).padStart(2, '0')}:${String(
        endDateTime.getMinutes(),
      ).padStart(2, '0')}`
    : ''

  const endDate = endDateTime
    ? formatDateKey(endDateTime)
    : ''

  const isScheduleValid = useMemo(() => {
    if (
      !selectedDate ||
      !selectedTime ||
      !selectedEndTime ||
      !selectedRate ||
      duration <= 0
    ) {
      return false
    }

    const selectedHour = Number(selectedTime.slice(0, 2))

    if (
      selectedHour < OPENING_HOUR ||
      selectedHour >= CLOSING_HOUR
    ) {
      return false
    }

    if (isPastStartHour(selectedHour)) return false
    return true
  }, [
    selectedDate,
    selectedTime,
    selectedEndTime,
    selectedRate,
    duration,
    isPastStartHour,
  ])

  const hasAvailableSelectedBikes =
    selectedBikes.length > 0 &&
    selectedBikes.every(
      (bikeId) => isBikeAvailable(bikeId) === true,
    )

  const hasMissingAvailability = bikes.some(
    (bike) => !getBikeAvailability(bike.id),
  )

  const canContinue =
    !submitting &&
    !ratesLoading &&
    Boolean(selectedRate) &&
    rates.length > 0 &&
    !availabilityLoading &&
    !availabilityError &&
    !hourAvailabilityLoading &&
    !hourAvailabilityError &&
    selectedHours.length > 0 &&
    selectedHours.every((hour) => hourAvailability[hour] === true) &&
    isScheduleValid &&
    hasAvailableSelectedBikes

  // Melanjutkan ke halaman konfirmasi booking.
  const handleContinue = () => {
    if (submitting) return

    if (!selectedBikeDetails.length) {
      alert('Silakan pilih minimal satu sepeda.')
      return
    }

    if (
      !selectedRate ||
      !selectedEndTime ||
      duration <= 0 ||
      packagePrice < 0
    ) {
      alert('Silakan pilih minimal satu jam penyewaan.')
      return
    }

    if (!isScheduleValid) {
      alert('Tanggal atau jam pengambilan tidak valid.')
      return
    }

    if (availabilityError) {
      alert('Ketersediaan sepeda belum dapat diperiksa.')
      return
    }

    if (!hasAvailableSelectedBikes) {
      alert('Salah satu sepeda yang dipilih tidak tersedia.')
      return
    }

    const items = selectedBikeDetails.map((bike) => ({
      bike_id: bike.id,
      slug: bike.slug,
      name: bike.name,
      quantity: 1,
      package_price: packagePrice,
      unit_price: packagePrice,
      subtotal: packagePrice,
    }))

    setSubmitting(true)

    navigate('/booking', {
      state: {
        items,
        date: selectedDate,
        startTime: selectedTime,
        endTime,
        endDate,
        durationHours: Number(duration),
        durationLabel: packageLabel,
        dayType: rentalDayType,
        packagePrice,
        totalPrice,
        dpAmount,
        remainingPayment,
        dpPercentage: 50,
      },
    })
  }

  // Loading halaman.
  if (loading || ratesLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F7F7]">
        <div className="text-center">
          <RefreshCw
            size={22}
            className="mx-auto animate-spin text-[#333333]"
          />
          <p className="mt-3 text-xs text-[#777777]">
            Memuat detail sepeda...
          </p>
        </div>
      </main>
    )
  }

  // Error halaman.
  if (pageError || !currentBike) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F7F7] px-5">
        <div className="max-w-sm text-center">
          <AlertCircle
            size={32}
            className="mx-auto text-[#777777]"
          />

          <h1 className="mt-3 text-lg font-bold text-[#111111]">
            Sepeda Tidak Ditemukan
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#777777]">
            {pageError || 'Sepeda yang kamu cari tidak tersedia.'}
          </p>

          <Link
            to="/bikes"
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white"
          >
            <ArrowLeft size={14} />
            Kembali ke Katalog
          </Link>
        </div>
      </main>
    )
  }

  const currentAvailability = getBikeAvailability(currentBike.id)
  const currentAvailable = isBikeAvailable(currentBike.id)

  return (
    <main className="min-h-screen bg-[#F7F7F7] pb-20 lg:pb-8">
      {/* HEADER */}
      <header className="bg-[#111111] px-4 text-white sm:px-6">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between">
          <Link to="/" className="flex items-center">
            <img
              src={logo}
              alt="DEROJAH"
              className="h-6 w-auto object-contain brightness-0 invert"
            />
          </Link>

          <Link
            to="/bikes"
            className="flex items-center gap-1.5 text-[11px] text-white/75 transition hover:text-white"
          >
            <ArrowLeft size={13} />
            Katalog
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
        {/* DETAIL SEPEDA DAN FORM */}
        <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8">
          {/* FOTO SEPEDA */}
          <div className="lg:sticky lg:top-5 lg:self-start">
            <div className="relative aspect-[16/9] max-h-[300px] overflow-hidden rounded-lg bg-[#EAEAEA] lg:aspect-[4/3] lg:max-h-[480px]">
              {currentBike.image_url ? (
                <img
                  src={currentBike.image_url}
                  alt={currentBike.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[#999999]">
                  <Bike size={48} strokeWidth={1} />
                </div>
              )}
            </div>

            <p className="mt-2 text-[9px] font-semibold tracking-[0.16em] text-[#999999]">
              DEROJAH BICYCLE COLLECTION
            </p>
          </div>

          {/* INFORMASI DAN FORM */}
          <div className="min-w-0">
            <div className="border-b border-[#E4E4E4] pb-3">
              <p className="text-[9px] font-bold tracking-[0.18em] text-[#999999]">
                DETAIL SEPEDA
              </p>

              <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
                  {currentBike.name}
                  <span className="text-[#999999]">.</span>
                </h1>

                <p className="text-xs font-semibold text-[#111111]">
                  {selectedRate
                    ? `${formatRupiah(hourlyPrice)} / jam`
                    : 'Tarif belum tersedia'}
                </p>
              </div>

              {currentBike.description && (
                <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-[#777777]">
                  {currentBike.description}
                </p>
              )}

              {ratesError && (
                <div className="mt-2 text-[10px] text-red-600">
                  {ratesError}
                  <button
                    type="button"
                    onClick={fetchRates}
                    className="ml-2 font-semibold underline"
                  >
                    Muat ulang
                  </button>
                </div>
              )}
            </div>

            {/* TANGGAL */}
            <section className="mt-4">
              <div className="mb-2 flex items-center gap-2">
                <CalendarDays size={14} className="text-[#555555]" />
                <h2 className="text-[11px] font-bold text-[#111111]">
                  Tanggal Pengambilan
                </h2>
              </div>

              <div className="relative">
                <button
                  type="button"
                  aria-expanded={isCalendarOpen}
                  aria-haspopup="dialog"
                  onClick={() => setIsCalendarOpen((open) => !open)}
                  className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md border border-[#DDDDDD] bg-white px-3 py-2 text-left transition hover:border-[#111111]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <CalendarDays
                      size={16}
                      className="shrink-0 text-[#555555]"
                    />
                    <span className="min-w-0">
                      <span className="block text-[9px] text-[#999999]">
                        Jadwal penyewaan
                      </span>
                      <span className="block truncate text-[11px] font-semibold capitalize text-[#111111]">
                        {formatDate(new Date(`${selectedDate}T12:00:00`))}
                      </span>
                    </span>
                  </span>

                  <ChevronRight
                    size={16}
                    className={`shrink-0 text-[#777777] transition-transform ${
                      isCalendarOpen ? 'rotate-90' : ''
                    }`}
                  />
                </button>

                {isCalendarOpen && (
                  <div
                    role="dialog"
                    aria-label="Pilih tanggal penyewaan"
                    className="absolute left-0 top-full z-30 mt-2 w-full max-w-[320px] rounded-lg border border-[#E2E2E2] bg-white p-3 shadow-xl"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs font-bold capitalize text-[#111111]">
                        {calendarMonthLabel}
                      </p>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label="Bulan sebelumnya"
                          disabled={!canChangeCalendarMonth(-1)}
                          onClick={() =>
                            setCalendarMonth((current) =>
                              new Date(
                                current.getFullYear(),
                                current.getMonth() - 1,
                                1,
                              ),
                            )
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#555555] hover:bg-[#F1F1F1] disabled:opacity-25"
                        >
                          <ChevronLeft size={16} />
                        </button>

                        <button
                          type="button"
                          aria-label="Bulan berikutnya"
                          onClick={() =>
                            setCalendarMonth((current) =>
                              new Date(
                                current.getFullYear(),
                                current.getMonth() + 1,
                                1,
                              ),
                            )
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#555555] hover:bg-[#F1F1F1]"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="mb-1 grid grid-cols-7 gap-1">
                      {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(
                        (day) => (
                          <div
                            key={day}
                            className="py-1 text-center text-[9px] font-semibold text-[#999999]"
                          >
                            {day}
                          </div>
                        ),
                      )}
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                      {calendarDays.map((date, index) => {
                        if (!date) {
                          return <div key={`empty-${index}`} />
                        }

                        const dateKey = formatDateKey(date)
                        const todayKey = getTodayDateKey()
                        const selectable = dateKey >= todayKey
                        const active = selectedDate === dateKey

                        return (
                          <button
                            key={dateKey}
                            type="button"
                            disabled={!selectable}
                            onClick={() => {
                              setSelectedDate(dateKey)
                              setIsCalendarOpen(false)
                            }}
                            className={`flex h-8 items-center justify-center rounded-md text-[11px] font-semibold transition ${
                              active
                                ? 'bg-[#111111] text-white'
                                : selectable
                                  ? 'text-[#333333] hover:bg-[#EEEEEE]'
                                  : 'cursor-not-allowed text-[#D0D0D0]'
                            }`}
                          >
                            {date.getDate()}
                          </button>
                        )
                      })}
                    </div>

                    <p className="mt-2 border-t border-[#EEEEEE] pt-2 text-[9px] text-[#999999]">
                      Tanggal yang dapat dipilih dimulai dari hari ini.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* JAM PENYEWAAN */}
            <section className="mt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock3 size={14} className="text-[#555555]" />
                  <h2 className="text-[11px] font-bold text-[#111111]">
                    Jam Penyewaan
                  </h2>
                </div>

                <span className="text-[9px] text-[#999999]">
                  06.00–22.00 WIB
                </span>
              </div>

              <p className="mt-1 text-[9px] text-[#999999]">
                Pilih jam secara berurutan sesuai durasi yang diinginkan.
              </p>

              {hourAvailabilityError ? (
                <div className="mt-2 rounded-md border border-red-200 bg-red-50 p-2.5">
                  <p className="text-[10px] text-red-600">
                    {hourAvailabilityError}
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      setHourAvailabilityRefresh((value) => value + 1)
                    }
                    className="mt-1 text-[10px] font-semibold text-red-700 underline"
                  >
                    Periksa kembali
                  </button>
                </div>
              ) : (
                <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                  {availableStartHours.map((hour) => {
                    const checked = selectedHours.includes(hour)
                    const available = hourAvailability[hour] === true
                    const verified = hourAvailability[hour] !== undefined
                    const disabled =
                      hourAvailabilityLoading ||
                      !verified ||
                      !available ||
                      isPastStartHour(hour)

                    return (
                      <label
                        key={hour}
                        className={`flex min-h-9 items-center justify-center gap-1 rounded-md border px-1 py-1.5 text-[10px] font-medium transition ${
                          checked
                            ? 'border-[#111111] bg-[#111111] text-white'
                            : 'border-[#E5E5E5] bg-white text-[#444444]'
                        } ${
                          disabled && !checked
                            ? 'cursor-not-allowed opacity-30'
                            : 'cursor-pointer'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled && !checked}
                          onChange={() => toggleHour(hour)}
                          aria-label={`Pukul ${formatTime(hour)}`}
                          className="h-3 w-3 shrink-0 accent-current"
                        />
                        {formatTime(hour)}
                      </label>
                    )
                  })}
                </div>
              )}

              <div className="mt-2 flex items-center justify-between text-[9px] text-[#999999]">
                <span>
                  {hourAvailabilityLoading
                    ? 'Memeriksa jadwal...'
                    : selectedHours.length
                      ? `${selectedHours.length} jam dipilih`
                      : 'Pilih jam mulai penyewaan.'}
                </span>

                {selectedHours.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedHours([])
                      setSelectedTime('')
                      setSelectedEndTime('')
                    }}
                    className="font-semibold text-[#555555] underline"
                  >
                    Reset jam
                  </button>
                )}
              </div>
            </section>

            {/* STATUS KETERSEDIAAN */}
            <section className="mt-3 flex items-center justify-between gap-3 border-y border-[#E5E5E5] py-2.5">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    currentAvailable === true
                      ? 'bg-green-600'
                      : currentAvailable === false
                        ? 'bg-red-500'
                        : 'bg-[#BBBBBB]'
                  }`}
                />

                <div>
                  <p className="text-[10px] font-semibold text-[#222222]">
                    {availabilityLoading
                      ? 'Memeriksa ketersediaan...'
                      : currentAvailable === true
                        ? 'Sepeda tersedia'
                        : currentAvailable === false
                          ? 'Sepeda tidak tersedia'
                          : 'Ketersediaan belum dipastikan'}
                  </p>
                  <p className="text-[9px] text-[#999999]">
                    {selectedTime && selectedEndTime
                      ? `${selectedTime}–${selectedEndTime} WIB`
                      : 'Pilih jadwal terlebih dahulu'}
                  </p>
                </div>
              </div>

              {availabilityLoading && (
                <RefreshCw
                  size={13}
                  className="animate-spin text-[#777777]"
                />
              )}

              {availabilityError && (
                <button
                  type="button"
                  onClick={fetchAvailability}
                  className="text-[9px] font-semibold text-red-600 underline"
                >
                  Coba lagi
                </button>
              )}
            </section>

            {availabilityError && (
              <p className="mt-2 text-[10px] text-red-600">
                {availabilityError}
              </p>
            )}
          </div>
        </div>

        {/* PILIHAN SEPEDA LAIN */}
        <section className="mt-6 border-t border-[#DDDDDD] pt-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#111111]">
                Pilih Sepeda
              </h2>
              <p className="mt-0.5 text-[9px] text-[#999999]">
                Pilih satu atau beberapa sepeda sekaligus.
              </p>
            </div>

            <span className="shrink-0 text-[10px] font-semibold text-[#555555]">
              {selectedBikeDetails.length} dipilih
            </span>
          </div>

          {availabilityError ? (
            <p className="mt-3 text-[10px] text-red-600">
              Ketersediaan sepeda lain belum dapat diperiksa.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#E8E8E8] border-y border-[#E8E8E8]">
              {bikes.map((bike) => {
                const selected = selectedBikes.includes(bike.id)
                const available = isBikeAvailable(bike.id)
                const isCurrent = bike.id === currentBike.id

                return (
                  <button
                    key={bike.id}
                    type="button"
                    disabled={available !== true || availabilityLoading}
                    onClick={() => toggleBike(bike)}
                    className={`flex w-full items-center gap-2.5 py-2 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      selected ? 'bg-[#EEEEEE]/70' : 'hover:bg-[#F0F0F0]'
                    }`}
                  >
                    <div className="h-10 w-12 shrink-0 overflow-hidden rounded-sm bg-[#EAEAEA]">
                      {bike.image_url ? (
                        <img
                          src={bike.image_url}
                          alt={bike.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#999999]">
                          <Bike size={18} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold text-[#111111]">
                        {bike.name}
                        {isCurrent && (
                          <span className="ml-1 font-normal text-[#999999]">
                            (Saat ini)
                          </span>
                        )}
                      </p>

                      <p className="mt-0.5 text-[9px] text-[#888888]">
                        {availabilityLoading
                          ? 'Memeriksa...'
                          : available === null
                            ? 'Belum diketahui'
                            : available
                              ? 'Tersedia'
                              : 'Tidak tersedia'}
                      </p>
                    </div>

                    <span className="text-[10px] font-medium text-[#555555]">
                      {selectedRate ? formatRupiah(packagePrice) : '-'}
                    </span>

                    <span
                      className={`mr-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                        selected
                          ? 'bg-[#111111] text-white'
                          : 'border border-[#CCCCCC] text-transparent'
                      }`}
                    >
                      {selected && <Check size={12} />}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          {!availabilityLoading &&
            !availabilityError &&
            hasMissingAvailability && (
              <p className="mt-2 text-[9px] leading-4 text-[#999999]">
                Sebagian sepeda belum memiliki data ketersediaan dari server
                dan belum dapat dipilih.
              </p>
            )}
        </section>

        {/* RINGKASAN PEMESANAN */}
        <section className="mt-5 border border-[#DDDDDD] bg-white p-3.5 sm:p-4">
          <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-2.5">
            <div className="flex items-center gap-2">
              <ShoppingBag size={14} className="text-[#555555]" />
              <h2 className="text-xs font-bold text-[#111111]">
                Ringkasan Penyewaan
              </h2>
            </div>

            <span className="text-[9px] text-[#999999]">
              DP 50%
            </span>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-3 py-3 sm:grid-cols-4">
            <div>
              <p className="text-[9px] text-[#999999]">Tanggal</p>
              <p className="mt-0.5 text-[10px] font-semibold text-[#222222]">
                {new Intl.DateTimeFormat('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                }).format(new Date(`${selectedDate}T12:00:00`))}
              </p>
            </div>

            <div>
              <p className="text-[9px] text-[#999999]">Jam</p>
              <p className="mt-0.5 text-[10px] font-semibold text-[#222222]">
                {selectedTime && selectedEndTime
                  ? `${selectedTime}–${selectedEndTime}`
                  : '-'}
              </p>
            </div>

            <div>
              <p className="text-[9px] text-[#999999]">Durasi</p>
              <p className="mt-0.5 text-[10px] font-semibold text-[#222222]">
                {packageLabel || '-'}
              </p>
            </div>

            <div>
              <p className="text-[9px] text-[#999999]">Jumlah sepeda</p>
              <p className="mt-0.5 text-[10px] font-semibold text-[#222222]">
                {selectedBikeDetails.length} sepeda
              </p>
            </div>
          </div>

          <div className="border-t border-[#EEEEEE] py-2.5">
            <p className="text-[9px] text-[#999999]">
              Sepeda yang dipilih
            </p>

            <div className="mt-1.5 flex flex-wrap gap-1">
              {selectedBikeDetails.length > 0 ? (
                selectedBikeDetails.map((bike) => (
                  <span
                    key={bike.id}
                    className="border border-[#DDDDDD] px-2 py-1 text-[9px] text-[#444444]"
                  >
                    {bike.name}
                  </span>
                ))
              ) : (
                <span className="text-[9px] text-[#999999]">
                  Belum ada sepeda dipilih.
                </span>
              )}
            </div>
          </div>

          <div className="flex items-end justify-between gap-3 border-t border-[#EEEEEE] pt-3">
            <div className="min-w-0">
              <p className="text-[9px] text-[#888888]">
                Total biaya penyewaan
              </p>

              <p className="mt-0.5 text-xl font-bold tracking-tight text-[#111111]">
                {formatRupiah(totalPrice)}
              </p>

              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-[#888888]">
                <span>DP: {formatRupiah(dpAmount)}</span>
                <span>Sisa: {formatRupiah(remainingPayment)}</span>
              </div>
            </div>

            <div className="hidden shrink-0 text-right sm:block">
              <p className="text-[9px] text-[#999999]">
                Harga per sepeda
              </p>
              <p className="text-[11px] font-semibold text-[#222222]">
                {selectedRate ? formatRupiah(packagePrice) : '-'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            disabled={!canContinue}
            className="mt-3 hidden min-h-10 w-full items-center justify-center gap-2 rounded-md bg-[#111111] px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-40 lg:flex"
          >
            {submitting ? (
              <>
                <RefreshCw size={13} className="animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                Lanjutkan Pemesanan
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </section>
      </div>

      {/* TOMBOL PEMESANAN MOBILE */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DDDDDD] bg-white/95 px-3 py-2.5 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[9px] text-[#888888]">
              Total penyewaan
            </p>

            <p className="truncate text-base font-bold text-[#111111]">
              {formatRupiah(totalPrice)}
            </p>

            <p className="text-[9px] text-[#999999]">
              DP {formatRupiah(dpAmount)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            disabled={!canContinue}
            className="flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#111111] px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitting ? (
              <>
                <RefreshCw size={13} className="animate-spin" />
                Memproses
              </>
            ) : (
              <>
                Lanjutkan
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  )
}

export default BikeDetail
