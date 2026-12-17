
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bike,
  CalendarDays,
  Check,
  Clock3,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'
import logo from '../../assets/logo hitam.png'

const OPENING_HOUR = 6
const CLOSING_HOUR = 22
const MAX_DAYS = 7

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

const formatTime = (hour) =>
  `${String(hour).padStart(2, '0')}:00`

const getTodayDateKey = () => formatDateKey(new Date())

const getEndDateTime = (date, startTime, duration) => {
  const [hour, minute] = startTime.split(':').map(Number)
  const result = new Date(`${date}T00:00:00`)

  result.setHours(hour + duration, minute, 0, 0)

  return result
}

const getAvailableStartHours = () =>
  Array.from(
    { length: CLOSING_HOUR - OPENING_HOUR + 1 },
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
  const [selectedTime, setSelectedTime] = useState('')
  const [duration, setDuration] = useState(1)

  const [selectedBikes, setSelectedBikes] = useState([])

  const [availability, setAvailability] = useState([])
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  const [availabilityError, setAvailabilityError] = useState('')

  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const availableDates = useMemo(() => {
    const dates = []
    const today = new Date()

    today.setHours(0, 0, 0, 0)

    for (let i = 0; i < MAX_DAYS; i++) {
      const date = new Date(today)
      date.setDate(today.getDate() + i)
      dates.push(date)
    }

    return dates
  }, [])

  const availableStartHours = useMemo(
    () => getAvailableStartHours(),
    [],
  )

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

  // Mengambil pilihan durasi aktif dari Supabase.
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

      setDuration((previous) => {
        const previousExists = activeRates.some(
          (rate) => Number(rate.duration_hours) === Number(previous),
        )

        return previousExists
          ? previous
          : Number(activeRates[0]?.duration_hours || 0)
      })

      if (activeRates.length === 0) {
        setRatesError('Belum ada durasi sewa yang aktif.')
      }
    } catch (error) {
      console.error('Gagal mengambil durasi sewa:', error)
      setRates([])
      setRatesError(error.message || 'Gagal memuat durasi sewa.')
    } finally {
      setRatesLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRates()
  }, [fetchRates])

  // Mengambil tarif berdasarkan durasi yang dipilih.
  const selectedRate = useMemo(
    () =>
      rates.find(
        (rate) => Number(rate.duration_hours) === Number(duration),
      ) || null,
    [rates, duration],
  )

  const rentalDayType = useMemo(
    () => getRentalDayType(selectedDate),
    [selectedDate],
  )

  const packagePrice = useMemo(() => {
    if (!selectedRate || !rentalDayType) return 0

    return Number(
      rentalDayType === 'weekend'
        ? selectedRate.weekend_price
        : selectedRate.weekday_price,
    )
  }, [selectedRate, rentalDayType])

  const packageLabel = selectedRate?.duration_label || ''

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

  // Menentukan jam pengambilan yang valid.
  useEffect(() => {
    if (!selectedDate) return

    const selectedHour = Number(selectedTime.slice(0, 2))

    const currentTimeValid =
      selectedTime &&
      availableStartHours.includes(selectedHour) &&
      !isPastStartHour(selectedHour)

    if (currentTimeValid) return

    const firstValidHour = availableStartHours.find(
      (hour) => !isPastStartHour(hour),
    )

    setSelectedTime(
      firstValidHour !== undefined
        ? formatTime(firstValidHour)
        : '',
    )
  }, [
    selectedDate,
    selectedTime,
    availableStartHours,
    isPastStartHour,
  ])

  // Memeriksa ketersediaan melalui RPC Supabase.
  const fetchAvailability = useCallback(async () => {
    if (
      ratesLoading ||
      !selectedRate ||
      !selectedDate ||
      !selectedTime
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
    duration,
  ])

  useEffect(() => {
    fetchAvailability()
  }, [fetchAvailability])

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

  // Menghitung total biaya.
  const totalPrice = packagePrice * selectedBikeDetails.length

  const dpAmount = Math.ceil(totalPrice * 0.5)
  const remainingPayment = totalPrice - dpAmount

  const endDateTime =
    selectedTime && selectedRate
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
    if (!selectedDate || !selectedTime || !selectedRate) return false

    const selectedHour = Number(selectedTime.slice(0, 2))

    if (
      selectedHour < OPENING_HOUR ||
      selectedHour > CLOSING_HOUR
    ) {
      return false
    }

    if (isPastStartHour(selectedHour)) return false

    return true
  }, [
    selectedDate,
    selectedTime,
    selectedRate,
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
    isScheduleValid &&
    hasAvailableSelectedBikes

  // Melanjutkan ke halaman konfirmasi booking.
  const handleContinue = () => {
    if (submitting) return

    if (!selectedBikeDetails.length) {
      alert('Silakan pilih minimal satu sepeda.')
      return
    }

    if (!selectedRate || packagePrice < 0) {
      alert('Durasi sewa belum tersedia.')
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
            size={24}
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
            size={34}
            className="mx-auto text-[#777777]"
          />

          <h1 className="mt-4 text-xl font-bold text-[#111111]">
            Sepeda Tidak Ditemukan
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#777777]">
            {pageError || 'Sepeda yang kamu cari tidak tersedia.'}
          </p>

          <Link
            to="/bikes"
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#333333]"
          >
            <ArrowLeft size={15} />
            Kembali ke Katalog
          </Link>
        </div>
      </main>
    )
  }

  const currentAvailability = getBikeAvailability(currentBike.id)
  const currentAvailable = isBikeAvailable(currentBike.id)

  return (
    <main className="min-h-screen bg-[#F7F7F7] pb-24 lg:pb-10">
      {/* HEADER */}
      <header className="bg-[#111111] px-4 text-white sm:px-6">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between">
          <Link to="/" className="flex items-center">
            <img
              src={logo}
              alt="DEROJAH"
              className="h-7 w-auto object-contain brightness-0 invert"
            />
          </Link>

          <Link
            to="/bikes"
            className="flex items-center gap-1.5 text-xs text-white/75 transition hover:text-white"
          >
            <ArrowLeft size={14} />
            Kembali ke Katalog
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* DETAIL SEPEDA */}
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
          {/* FOTO */}
          <div className="lg:sticky lg:top-6 lg:self-start">
            <div className="relative aspect-[4/3] max-h-[430px] overflow-hidden rounded-md bg-[#EAEAEA]">
              {currentBike.image_url ? (
                <img
                  src={currentBike.image_url}
                  alt={currentBike.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[#999999]">
                  <Bike size={54} strokeWidth={1} />
                </div>
              )}
            </div>

            <p className="mt-2.5 text-[10px] font-semibold tracking-[0.18em] text-[#999999]">
              DEROJAH BICYCLE COLLECTION
            </p>
          </div>

          {/* INFORMASI DAN FORM PEMESANAN */}
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-[0.2em] text-[#888888]">
              DETAIL SEPEDA
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
              {currentBike.name}
              <span className="text-[#999999]">.</span>
            </h1>

            <p className="mt-3 text-xs leading-6 text-[#777777]">
              {currentBike.description ||
                'Informasi sepeda belum ditambahkan.'}
            </p>

            {/* DURASI SEWA */}
            <section className="mt-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-[#111111]">
                  Durasi Sewa
                </h2>

                <span className="text-[10px] text-[#999999]">
                  Pilih durasi
                </span>
              </div>

              {ratesError ? (
                <div className="mt-3 border border-red-200 bg-red-50 p-3">
                  <p className="text-xs text-red-600">
                    {ratesError}
                  </p>

                  <button
                    type="button"
                    onClick={fetchRates}
                    className="mt-2 text-[11px] font-semibold text-red-700 underline"
                  >
                    Muat ulang durasi
                  </button>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {rates.map((rate) => {
                    const active =
                      Number(duration) === Number(rate.duration_hours)

                    return (
                      <button
                        key={rate.id}
                        type="button"
                        onClick={() =>
                          setDuration(Number(rate.duration_hours))
                        }
                        className={`min-h-[42px] rounded-md border px-2 py-2 text-center text-xs font-semibold transition ${
                          active
                            ? 'border-[#111111] bg-[#111111] text-white'
                            : 'border-[#DDDDDD] bg-white text-[#555555] hover:border-[#111111]'
                        }`}
                      >
                        {rate.duration_label}
                      </button>
                    )
                  })}
                </div>
              )}
            </section>

            {/* TANGGAL */}
            <section className="mt-6">
              <div className="flex items-center gap-2">
                <CalendarDays size={15} className="text-[#555555]" />

                <h2 className="text-xs font-bold text-[#111111]">
                  Tanggal Pengambilan
                </h2>
              </div>

              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {availableDates.map((date) => {
                  const dateKey = formatDateKey(date)
                  const active = selectedDate === dateKey

                  return (
                    <button
                      key={dateKey}
                      type="button"
                      onClick={() => setSelectedDate(dateKey)}
                      className={`min-w-[57px] flex-1 rounded-md border px-1.5 py-2 text-center transition ${
                        active
                          ? 'border-[#111111] bg-[#111111] text-white'
                          : 'border-[#DDDDDD] bg-white text-[#555555] hover:border-[#111111]'
                      }`}
                    >
                      <span className="block text-[9px]">
                        {dateKey === getTodayDateKey()
                          ? 'Hari ini'
                          : new Intl.DateTimeFormat('id-ID', {
                              weekday: 'short',
                            }).format(date)}
                      </span>

                      <span className="mt-0.5 block text-base font-bold">
                        {date.getDate()}
                      </span>

                      <span className="block text-[9px]">
                        {new Intl.DateTimeFormat('id-ID', {
                          month: 'short',
                        }).format(date)}
                      </span>
                    </button>
                  )
                })}
              </div>

              <p className="mt-2 text-[10px] text-[#888888]">
                {formatDate(new Date(`${selectedDate}T12:00:00`))}
              </p>
            </section>

            {/* JAM PENGAMBILAN */}
            <section className="mt-6">
              <div className="flex items-center gap-2">
                <Clock3 size={15} className="text-[#555555]" />

                <h2 className="text-xs font-bold text-[#111111]">
                  Jam Pengambilan
                </h2>
              </div>

              <p className="mt-1.5 text-[10px] leading-5 text-[#999999]">
                Tersedia pukul 06.00–22.00 WIB. Durasi sewa dapat melewati
                jam operasional dan tengah malam.
              </p>

              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {availableStartHours.map((hour) => {
                  const time = formatTime(hour)
                  const active = selectedTime === time
                  const isPast = isPastStartHour(hour)

                  return (
                    <button
                      key={hour}
                      type="button"
                      disabled={isPast}
                      onClick={() => setSelectedTime(time)}
                      className={`min-h-[38px] rounded-md border px-2 py-2 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-30 ${
                        active
                          ? 'border-[#111111] bg-[#111111] text-white'
                          : 'border-[#DDDDDD] bg-white text-[#555555] hover:border-[#111111]'
                      }`}
                    >
                      {time}
                    </button>
                  )
                })}
              </div>
            </section>

            {/* KETERSEDIAAN */}
            <section className="mt-6 border border-[#DDDDDD] bg-white p-3.5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xs font-bold text-[#111111]">
                  Ketersediaan Sepeda
                </h2>

                {availabilityLoading && (
                  <RefreshCw
                    size={14}
                    className="animate-spin text-[#777777]"
                  />
                )}
              </div>

              {availabilityError ? (
                <div className="mt-2">
                  <p className="text-xs text-red-600">
                    {availabilityError}
                  </p>

                  <button
                    type="button"
                    onClick={fetchAvailability}
                    className="mt-2 text-[10px] font-semibold text-[#111111] underline"
                  >
                    Coba periksa kembali
                  </button>
                </div>
              ) : availabilityLoading ? (
                <p className="mt-2 text-[11px] text-[#888888]">
                  Memeriksa ketersediaan...
                </p>
              ) : !currentAvailability ? (
                <div className="mt-2">
                  <p className="text-[11px] text-[#777777]">
                    Ketersediaan belum dapat dipastikan.
                  </p>

                  <button
                    type="button"
                    onClick={fetchAvailability}
                    className="mt-2 text-[10px] font-semibold underline"
                  >
                    Periksa kembali
                  </button>
                </div>
              ) : (
                <div className="mt-2 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#111111]">
                      {currentAvailable ? 'Tersedia' : 'Tidak tersedia'}
                    </p>

                    <p className="mt-0.5 text-[10px] text-[#888888]">
                      {currentAvailable
                        ? 'Dapat dipilih untuk jadwal ini.'
                        : 'Tidak tersedia pada jadwal ini.'}
                    </p>
                  </div>

                  <span
                    className={`rounded px-2 py-1 text-[9px] font-semibold ${
                      currentAvailable
                        ? 'bg-[#E8F4E8] text-[#287A36]'
                        : 'bg-[#FCE8E8] text-[#B42318]'
                    }`}
                  >
                    {currentAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}
                  </span>
                </div>
              )}
            </section>
          </div>
        </div>

        {/* PILIHAN SEPEDA LAIN */}
        <section className="mt-12 border-t border-[#DDDDDD] pt-7">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#999999]">
                DEROJAH COLLECTION
              </p>

              <h2 className="mt-1.5 text-xl font-bold text-[#111111]">
                Pilih Sepeda Lain
              </h2>
            </div>

            <p className="text-[10px] text-[#888888]">
              Kamu dapat memilih lebih dari satu sepeda.
            </p>
          </div>

          {availabilityError ? (
            <p className="mt-5 text-xs text-red-600">
              Ketersediaan sepeda lain belum dapat diperiksa.
            </p>
          ) : (
            <div className="mt-5 divide-y divide-[#E2E2E2] border-y border-[#E2E2E2]">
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
                    className={`flex w-full items-center gap-3 py-3 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      selected ? 'bg-[#EEEEEE]/60' : 'hover:bg-[#F0F0F0]'
                    }`}
                  >
                    <div className="h-12 w-14 shrink-0 overflow-hidden rounded-sm bg-[#EAEAEA]">
                      {bike.image_url ? (
                        <img
                          src={bike.image_url}
                          alt={bike.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#999999]">
                          <Bike size={21} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#111111]">
                        {bike.name}
                        {isCurrent && (
                          <span className="ml-1 font-normal text-[#999999]">
                            (Saat ini)
                          </span>
                        )}
                      </p>

                      <p className="mt-1 text-[10px] text-[#888888]">
                        {availabilityLoading
                          ? 'Memeriksa...'
                          : available === null
                            ? 'Belum diketahui'
                            : available
                              ? 'Tersedia'
                              : 'Tidak tersedia'}
                      </p>
                    </div>

                    <span className="mr-1 text-[10px] text-[#777777]">
                      {selectedRate
                        ? formatRupiah(packagePrice)
                        : '-'}
                    </span>

                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        selected
                          ? 'bg-[#111111] text-white'
                          : 'border border-[#CCCCCC] text-transparent'
                      }`}
                    >
                      {selected && <Check size={13} />}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          {!availabilityLoading &&
            !availabilityError &&
            hasMissingAvailability && (
              <p className="mt-3 text-[10px] leading-5 text-[#999999]">
                Sebagian sepeda belum memiliki data ketersediaan dari server
                dan belum dapat dipilih.
              </p>
            )}
        </section>

        {/* RINGKASAN PEMESANAN */}
        <section className="mt-10 border border-[#DDDDDD] bg-white p-4 sm:p-5">
          <div className="flex items-center gap-2 border-b border-[#EEEEEE] pb-3">
            <ShoppingBag size={16} className="text-[#555555]" />

            <h2 className="text-sm font-bold text-[#111111]">
              Ringkasan Penyewaan
            </h2>
          </div>

          <div className="grid gap-5 pt-4 lg:grid-cols-[1fr_280px]">
            {/* DETAIL */}
            <div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-[11px] sm:grid-cols-3">
                <div>
                  <p className="text-[#999999]">Tanggal</p>
                  <p className="mt-1 font-semibold text-[#222222]">
                    {new Intl.DateTimeFormat('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    }).format(new Date(`${selectedDate}T12:00:00`))}
                  </p>
                </div>

                <div>
                  <p className="text-[#999999]">Pengambilan</p>
                  <p className="mt-1 font-semibold text-[#222222]">
                    {selectedTime || '-'}
                  </p>
                </div>

                <div>
                  <p className="text-[#999999]">Pengembalian</p>
                  <p className="mt-1 font-semibold text-[#222222]">
                    {endDate
                      ? `${new Intl.DateTimeFormat('id-ID', {
                          day: 'numeric',
                          month: 'short',
                        }).format(new Date(`${endDate}T12:00:00`))}, ${endTime}`
                      : '-'}
                  </p>
                </div>

                <div>
                  <p className="text-[#999999]">Durasi</p>
                  <p className="mt-1 font-semibold text-[#222222]">
                    {packageLabel || '-'}
                  </p>
                </div>

                <div>
                  <p className="text-[#999999]">Jenis tarif</p>
                  <p className="mt-1 font-semibold text-[#222222]">
                    {rentalDayType === 'weekend'
                      ? 'Akhir pekan'
                      : 'Hari kerja'}
                  </p>
                </div>

                <div>
                  <p className="text-[#999999]">Jumlah sepeda</p>
                  <p className="mt-1 font-semibold text-[#222222]">
                    {selectedBikeDetails.length} sepeda
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-[#EEEEEE] pt-3">
                <p className="text-[10px] text-[#999999]">
                  Sepeda yang dipilih
                </p>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedBikeDetails.length > 0 ? (
                    selectedBikeDetails.map((bike) => (
                      <span
                        key={bike.id}
                        className="border border-[#DDDDDD] px-2 py-1 text-[10px] text-[#444444]"
                      >
                        {bike.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-[#999999]">
                      Belum ada sepeda dipilih.
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* TOTAL HARGA */}
            <div className="border-t border-[#EEEEEE] pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#888888]">
                  Harga per sepeda
                </span>

                <span className="font-semibold text-[#222222]">
                  {selectedRate ? formatRupiah(packagePrice) : '-'}
                </span>
              </div>

              <div className="mt-3 border-t border-[#EEEEEE] pt-3">
                <p className="text-[10px] text-[#888888]">
                  Total biaya sewa
                </p>

                <p className="mt-1 text-2xl font-bold tracking-tight text-[#111111]">
                  {formatRupiah(totalPrice)}
                </p>
              </div>

              <div className="mt-3 space-y-2 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#888888]">DP 50%</span>
                  <span className="font-semibold text-[#222222]">
                    {formatRupiah(dpAmount)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-[#888888]">
                    Sisa pembayaran
                  </span>
                  <span className="font-semibold text-[#222222]">
                    {formatRupiah(remainingPayment)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleContinue}
                disabled={!canContinue}
                className="mt-5 hidden w-full items-center justify-center gap-2 rounded-md bg-[#111111] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-40 lg:flex"
              >
                {submitting ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    Lanjutkan Pemesanan
                    <ArrowRight size={15} />
                  </>
                )}
              </button>

              <p className="mt-2 hidden text-center text-[9px] text-[#999999] lg:block">
                Pembayaran DP dilakukan pada tahap berikutnya.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* TOMBOL MOBILE */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DDDDDD] bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] text-[#888888]">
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
            className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-[#111111] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitting ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                Memproses
              </>
            ) : (
              <>
                Lanjutkan
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  )
}

export default BikeDetail
