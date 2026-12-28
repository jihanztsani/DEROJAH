
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Search, Eye, CalendarDays, Bike, Users, Clock, CheckCircle2, Wallet,
  Banknote, Landmark, X, ChevronDown, Receipt, CircleDollarSign,
  LoaderCircle, AlertCircle, Pencil, Ban, RefreshCw, CalendarClock, Info,
  ClipboardList,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

const PAGE_SIZE = 1000

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const toLocalDateString = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const formatDate = (value) => {
  if (!value) return '-'
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

const formatTime = (value) => value ? String(value).slice(0, 5) : '-'

const getEndTime = (start, duration) => {
  if (!start || !duration) return '-'
  const [h, m] = String(start).split(':').map(Number)
  const date = new Date(2000, 0, 1, h, m + Number(duration) * 60)
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

const statusLabels = {
  pending: 'Menunggu',
  confirmed: 'Dikonfirmasi',
  ongoing: 'Sedang Berlangsung',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
  verified: 'Terverifikasi',
  rejected: 'Ditolak',
}

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  ongoing: 'bg-violet-50 text-violet-700 border-violet-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
}

const statusDots = {
  pending: 'bg-amber-500',
  confirmed: 'bg-blue-500',
  ongoing: 'bg-violet-500',
  completed: 'bg-emerald-500',
  cancelled: 'bg-red-500',
  verified: 'bg-emerald-500',
  rejected: 'bg-red-500',
}

const statusOptions = [
  ['pending', 'Menunggu'],
  ['confirmed', 'Dikonfirmasi'],
  ['ongoing', 'Sedang Berlangsung'],
  ['completed', 'Selesai'],
  ['cancelled', 'Dibatalkan'],
]

const allowedTransitions = {
  pending: [],
  confirmed: ['ongoing'],
  ongoing: ['completed'],
  completed: [],
  cancelled: [],
}

const paymentMethodLabels = {
  cash: 'Tunai',
  transfer: 'Transfer Bank',
}

const bookingSelect = `
  id, booking_code, customer_id, rental_date, start_time, duration_hours,
  status, notes, created_at, total_price, dp_amount, remaining_payment,
  customers (id, full_name, phone, email),
  booking_items (id, quantity, unit_price, bikes (id, name)),
  payments (id, payment_type, method, amount, status, proof_url, verified_by, verified_at, created_at)
`

const formatBooking = (booking) => ({
  ...booking,
  customer: booking.customers?.full_name || '-',
  phone: booking.customers?.phone || '-',
  email: booking.customers?.email || '-',
  bikes: (booking.booking_items || []).map((item) => ({
    id: item.id,
    bike_id: item.bikes?.id,
    name: item.bikes?.name || 'Sepeda tidak ditemukan',
    quantity: Number(item.quantity) || 0,
    unit_price: Number(item.unit_price) || 0,
  })),
  payments: (booking.payments || []).sort(
    (a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0)
  ),
  total: Number(booking.total_price) || 0,
})

const getPaidAmount = (booking) =>
  (booking?.payments || [])
    .filter((p) => p.status === 'verified')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0)

const getVerifiedDPAmount = (booking) =>
  (booking?.payments || [])
    .filter((p) => p.payment_type === 'dp' && p.status === 'verified')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0)

const getRemainingAmount = (booking) =>
  Math.max((Number(booking?.total_price) || 0) - getPaidAmount(booking), 0)

const hasPendingPayments = (booking) =>
  (booking?.payments || []).some((p) => p.status === 'pending')

const isPaymentComplete = (booking) => {
  if (!booking) return false

  const total = Number(booking.total_price) || 0
  const dpRequired = Number(booking.dp_amount) || 0

  return (
    total > 0 &&
    dpRequired > 0 &&
    getVerifiedDPAmount(booking) >= dpRequired &&
    getPaidAmount(booking) >= total &&
    !hasPendingPayments(booking)
  )
}

const getPaymentCompletionMessage = (booking) => {
  const dpRequired = Number(booking?.dp_amount) || 0
  const dpPaid = getVerifiedDPAmount(booking)
  const total = Number(booking?.total_price) || 0
  const paid = getPaidAmount(booking)

  if (dpPaid < dpRequired) {
    return `DP belum terverifikasi penuh. Kekurangan DP: ${formatRupiah(dpRequired - dpPaid)}.`
  }

  if (hasPendingPayments(booking)) {
    return 'Masih ada pembayaran yang menunggu verifikasi.'
  }

  if (paid < total) {
    return `Pembayaran belum lunas. Sisa pembayaran: ${formatRupiah(total - paid)}.`
  }

  return 'Pembayaran sudah lengkap.'
}

const isEditable = (status) => ['pending', 'confirmed'].includes(status)

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyles[status] || 'border-gray-200 bg-gray-50 text-gray-600'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${statusDots[status] || 'bg-gray-400'}`} />
      {statusLabels[status] || status || '-'}
    </span>
  )
}

function StatusSelect({ booking, onChange, disabled }) {
  const colors = {
    pending: 'border-amber-200 bg-amber-50 text-amber-700',
    confirmed: 'border-blue-200 bg-blue-50 text-blue-700',
    ongoing: 'border-violet-200 bg-violet-50 text-violet-700',
    completed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    cancelled: 'border-red-200 bg-red-50 text-red-700',
  }

  const paymentComplete = isPaymentComplete(booking)

  return (
    <div className="w-fit">
      <div className="relative">
        <select
          value={booking.status}
          disabled={disabled}
          onChange={(e) =>
            e.target.value !== booking.status &&
            onChange(booking, e.target.value)
          }
          className={`w-full min-w-[165px] cursor-pointer appearance-none rounded-lg border py-2 pl-3 pr-8 text-xs font-semibold outline-none transition focus:border-[#111111] focus:ring-2 focus:ring-black/5 disabled:cursor-not-allowed disabled:opacity-60 ${colors[booking.status] || 'border-gray-200 bg-gray-50 text-gray-600'}`}
        >
          {statusOptions.map(([value, label]) => {
            const transitionBlocked =
              value !== booking.status &&
              !allowedTransitions[booking.status]?.includes(value)

            const paymentBlocked =
              value === 'completed' && !paymentComplete

            return (
              <option
                key={value}
                value={value}
                disabled={transitionBlocked || paymentBlocked}
              >
                {label}{paymentBlocked ? ' - Belum Lunas' : ''}
              </option>
            )
          })}
        </select>

        <ChevronDown
          size={14}
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 opacity-70"
        />
      </div>

      {booking.status === 'ongoing' && !paymentComplete && (
        <p className="mt-1 max-w-[175px] text-[10px] leading-relaxed text-amber-700">
          Pelunasan belum lengkap.
        </p>
      )}
    </div>
  )
}

function StatusInformation({ status }) {
  const information = {
    pending: [
      'Menunggu Verifikasi Pembayaran',
      'Periksa bukti pembayaran DP pelanggan. Setelah pembayaran valid, lakukan verifikasi DP untuk mengonfirmasi pesanan.',
      'border-amber-200 bg-amber-50 text-amber-800',
    ],
    confirmed: [
      'Pesanan Telah Dikonfirmasi',
      'Pesanan sudah dikonfirmasi. Ketika pelanggan mulai mengambil sepeda, ubah status menjadi Sedang Berlangsung.',
      'border-blue-200 bg-blue-50 text-blue-800',
    ],
    ongoing: [
      'Penyewaan Sedang Berlangsung',
      'Sepeda sedang disewa pelanggan. Setelah sepeda dikembalikan dan pembayaran lunas, ubah status menjadi Selesai.',
      'border-violet-200 bg-violet-50 text-violet-800',
    ],
    completed: [
      'Penyewaan Telah Selesai',
      'Penyewaan sudah selesai. Pastikan sepeda telah dikembalikan.',
      'border-emerald-200 bg-emerald-50 text-emerald-800',
    ],
    cancelled: [
      'Pesanan Dibatalkan',
      'Pesanan ini telah dibatalkan dan tidak dapat diproses kembali.',
      'border-red-200 bg-red-50 text-red-800',
    ],
  }

  const item = information[status]
  if (!item) return null

  return (
    <div className={`rounded-lg border p-3 ${item[2]}`}>
      <p className="text-sm font-bold">{item[0]}</p>
      <p className="mt-1 text-xs leading-relaxed opacity-90">{item[1]}</p>
    </div>
  )
}

function ErrorMessage({ children, className = '' }) {
  if (!children) return null

  return (
    <div className={`flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 ${className}`}>
      <AlertCircle size={15} className="mt-0.5 shrink-0" />
      <p>{children}</p>
    </div>
  )
}

function Section({ icon: Icon, title, children, className = '' }) {
  return (
    <section className={`rounded-lg border border-[#E5E5E5] bg-white p-4 ${className}`}>
      <div className="mb-3 flex items-center gap-2">
        <Icon size={17} />
        <h3 className="text-sm font-bold text-[#111111]">{title}</h3>
      </div>
      {children}
    </section>
  )
}

function Bookings() {
  const [bookings, setBookings] = useState([])
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedDate, setSelectedDate] = useState('all')

  const [selectedBooking, setSelectedBooking] = useState(null)
  const [showEditForm, setShowEditForm] = useState(false)
  const [showCancelForm, setShowCancelForm] = useState(false)
  const [showPaymentForm, setShowPaymentForm] = useState(false)

  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [paymentAmount, setPaymentAmount] = useState('')
  const [cancelReason, setCancelReason] = useState('')

  const [editForm, setEditForm] = useState({
    rental_date: '',
    start_time: '',
    duration_hours: '',
    bike_ids: [],
  })

  const [availableBikes, setAvailableBikes] = useState([])
  const [rentalRates, setRentalRates] = useState([])
  const [availabilityLoading, setAvailabilityLoading] = useState(false)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState('')
  const [actionError, setActionError] = useState('')

  // Mencegah permintaan pengambilan data bertumpuk.
  const fetchingRef = useRef(false)

  // Menandai bahwa ada permintaan refresh baru ketika
  // proses pengambilan data sebelumnya belum selesai.
  const refreshQueuedRef = useRef(false)

  const fetchBookings = useCallback(async ({ silent = false } = {}) => {
    if (fetchingRef.current) {
      refreshQueuedRef.current = true
      return
    }

    fetchingRef.current = true

    if (!silent) {
      setLoading(true)
      setPageError('')
    }

    try {
      let allRows = []
      let from = 0

      while (true) {
        const to = from + PAGE_SIZE - 1

        const { data, error } = await supabase
          .from('bookings')
          .select(bookingSelect)
          .order('rental_date', { ascending: false })
          .order('start_time', { ascending: true })
          .range(from, to)

        if (error) throw error

        const rows = data || []
        allRows = allRows.concat(rows)

        if (rows.length < PAGE_SIZE) break

        from += PAGE_SIZE
      }

      setBookings(allRows.map(formatBooking))
      setPageError('')
    } catch (error) {
      console.error('Gagal mengambil data penyewaan:', error)

      // Ketika refresh otomatis gagal, pertahankan data
      // yang sudah tampil dan jangan mengosongkan tabel.
      if (!silent) {
        setPageError(error.message || 'Gagal mengambil data penyewaan.')
        setBookings([])
      }
    } finally {
      fetchingRef.current = false

      if (!silent) {
        setLoading(false)
      }

      // Jika ada permintaan refresh ketika proses sebelumnya
      // masih berjalan, jalankan satu refresh tambahan.
      if (refreshQueuedRef.current) {
        refreshQueuedRef.current = false

        setTimeout(() => {
          fetchBookings({ silent: true })
        }, 300)
      }
    }
  }, [])

  const refreshSelectedBooking = async (bookingId) => {
    const { data, error } = await supabase
      .from('bookings')
      .select(bookingSelect)
      .eq('id', bookingId)
      .single()

    if (error) throw error

    const formatted = formatBooking(data)

    setSelectedBooking(formatted)
    setBookings((current) =>
      current.map((item) =>
        item.id === bookingId ? formatted : item
      )
    )

    return formatted
  }

  // =========================================================
  // PEMBARUAN OTOMATIS SUPABASE REALTIME + POLLING CADANGAN
  // =========================================================

  useEffect(() => {
    let mounted = true

    // Pengambilan data pertama kali.
    fetchBookings()

    // Dengarkan INSERT, UPDATE, dan DELETE pada tabel bookings.
    const channel = supabase
      .channel('admin-bookings-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
        },
        (payload) => {
          console.log('Perubahan booking terdeteksi:', payload.eventType)

          if (mounted) {
            fetchBookings({ silent: true })
          }
        }
      )
      .subscribe((status) => {
        console.log('Status Realtime bookings:', status)

        if (
          mounted &&
          ['SUBSCRIBED', 'CHANNEL_ERROR', 'TIMED_OUT'].includes(status)
        ) {
          // Ambil data terbaru setelah koneksi Realtime berubah.
          fetchBookings({ silent: true })
        }
      })

    // Cadangan jika Realtime terputus atau notifikasi terlewat.
    const refreshInterval = setInterval(() => {
      if (mounted) {
        fetchBookings({ silent: true })
      }
    }, 15000)

    // Refresh ketika admin kembali ke tab halaman.
    const handleFocus = () => {
      if (mounted) {
        fetchBookings({ silent: true })
      }
    }

    // Refresh ketika tab kembali terlihat.
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && mounted) {
        fetchBookings({ silent: true })
      }
    }

    window.addEventListener('focus', handleFocus)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      mounted = false

      clearInterval(refreshInterval)
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('visibilitychange', handleVisibilityChange)

      supabase.removeChannel(channel)
    }
  }, [fetchBookings])

  const filteredByDate = useMemo(
    () =>
      selectedDate === 'all'
        ? bookings
        : bookings.filter(
            (booking) => booking.rental_date === selectedDate
          ),
    [bookings, selectedDate]
  )

  const filteredBookings = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    return filteredByDate.filter((booking) => {
      const bikeNames = booking.bikes
        .map((bike) => bike.name)
        .join(' ')
        .toLowerCase()

      const values = [
        booking.booking_code,
        booking.customer,
        booking.phone,
        booking.email,
        bikeNames,
      ]

      const matchesSearch =
        !keyword ||
        values.some((value) =>
          (value || '').toLowerCase().includes(keyword)
        )

      return (
        matchesSearch &&
        (filterStatus === 'all' || booking.status === filterStatus)
      )
    })
  }, [filteredByDate, search, filterStatus])

  const stats = useMemo(
    () => ({
      total: filteredByDate.length,
      pending: filteredByDate.filter((b) => b.status === 'pending').length,
      confirmed: filteredByDate.filter((b) => b.status === 'confirmed').length,
      ongoing: filteredByDate.filter((b) => b.status === 'ongoing').length,
      completed: filteredByDate.filter((b) => b.status === 'completed').length,
    }),
    [filteredByDate]
  )

  const statCards = [
    { label: 'Total Penyewaan', value: stats.total, icon: CalendarDays },
    { label: 'Menunggu', value: stats.pending, icon: Clock },
    { label: 'Dikonfirmasi', value: stats.confirmed, icon: CheckCircle2 },
    { label: 'Berlangsung', value: stats.ongoing, icon: Bike },
  ]

  const openBooking = (booking) => {
    setSelectedBooking(booking)
    setShowPaymentForm(false)
    setShowEditForm(false)
    setShowCancelForm(false)
    setPaymentAmount('')
    setPaymentMethod('cash')
    setCancelReason('')
    setActionError('')
  }

  const closeModal = () => {
    if (saving) return

    setSelectedBooking(null)
    setShowPaymentForm(false)
    setShowEditForm(false)
    setShowCancelForm(false)
    setActionError('')
  }

  const openEditForm = () => {
    if (!selectedBooking || !isEditable(selectedBooking.status)) return

    setEditForm({
      rental_date: selectedBooking.rental_date,
      start_time: formatTime(selectedBooking.start_time),
      duration_hours: String(selectedBooking.duration_hours),
      bike_ids: selectedBooking.bikes.map((bike) => bike.bike_id),
    })

    setAvailableBikes([])
    setActionError('')
    setShowPaymentForm(false)
    setShowCancelForm(false)
    setShowEditForm(true)
  }

  useEffect(() => {
    if (!showEditForm) return

    const fetchRates = async () => {
      const { data, error } = await supabase
        .from('rental_rates')
        .select('id, duration_hours, duration_label, is_active, sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })

      if (error) {
        setActionError(error.message || 'Gagal mengambil pilihan durasi.')
        return
      }

      setRentalRates(data || [])
    }

    fetchRates()
  }, [showEditForm])

  const fetchAvailableBikes = useCallback(async () => {
    if (
      !showEditForm ||
      !editForm.rental_date ||
      !editForm.start_time ||
      !editForm.duration_hours
    ) {
      setAvailableBikes([])
      return
    }

    setAvailabilityLoading(true)
    setActionError('')

    try {
      const [bikesResult, availabilityResult] = await Promise.all([
        supabase
          .from('bikes')
          .select('id, name, is_active')
          .eq('is_active', true)
          .order('sort_order', { ascending: true }),

        supabase.rpc('get_bike_availability', {
          p_rental_date: editForm.rental_date,
          p_start_time: editForm.start_time,
          p_duration_hours: Number(editForm.duration_hours),
        }),
      ])

      if (bikesResult.error) throw bikesResult.error
      if (availabilityResult.error) throw availabilityResult.error

      const availabilityMap = new Map(
        (availabilityResult.data || []).map((bike) => [
          bike.id,
          Number(bike.available_count) || 0,
        ])
      )

      const currentBikeIds =
        selectedBooking?.bikes.map((bike) => bike.bike_id) || []

      setAvailableBikes(
        (bikesResult.data || []).map((bike) => ({
          ...bike,
          available_count: availabilityMap.get(bike.id) || 0,
          is_current: currentBikeIds.includes(bike.id),
        }))
      )
    } catch (error) {
      console.error('Gagal mengambil ketersediaan sepeda:', error)
      setActionError(
        error.message || 'Gagal memuat ketersediaan sepeda.'
      )
      setAvailableBikes([])
    } finally {
      setAvailabilityLoading(false)
    }
  }, [
    showEditForm,
    editForm.rental_date,
    editForm.start_time,
    editForm.duration_hours,
    selectedBooking,
  ])

  useEffect(() => {
    fetchAvailableBikes()
  }, [fetchAvailableBikes])

  const toggleBike = (bikeId) =>
    setEditForm((current) => ({
      ...current,
      bike_ids: current.bike_ids.includes(bikeId)
        ? current.bike_ids.filter((id) => id !== bikeId)
        : [...current.bike_ids, bikeId],
    }))

  const saveBookingChanges = async (event) => {
    event.preventDefault()

    if (!selectedBooking || saving) return

    if (!isEditable(selectedBooking.status)) {
      return setActionError('Pesanan ini tidak dapat diubah.')
    }

    if (!editForm.rental_date || !editForm.start_time) {
      return setActionError('Tanggal dan jam penyewaan wajib diisi.')
    }

    if (
      editForm.start_time < '06:00' ||
      editForm.start_time > '22:00'
    ) {
      return setActionError(
        'Jam penyewaan harus antara 06:00 sampai 22:00.'
      )
    }

    if (!editForm.duration_hours) {
      return setActionError('Pilih durasi penyewaan.')
    }

    if (!editForm.bike_ids.length) {
      return setActionError('Pilih minimal satu sepeda.')
    }

    setSaving(true)
    setActionError('')

    try {
      const { data, error } = await supabase.rpc(
        'admin_update_booking',
        {
          p_booking_id: selectedBooking.id,
          p_rental_date: editForm.rental_date,
          p_start_time: editForm.start_time,
          p_duration_hours: Number(editForm.duration_hours),
          p_items: editForm.bike_ids.map((bike_id) => ({
            bike_id,
            quantity: 1,
          })),
        }
      )

      if (error) throw error

      if (data?.success === false) {
        throw new Error(data.message || 'Gagal memperbarui pesanan.')
      }

      setShowEditForm(false)
      await fetchBookings()
      await refreshSelectedBooking(selectedBooking.id)

      window.alert(data?.message || 'Pesanan berhasil diperbarui.')
    } catch (error) {
      console.error('Gagal memperbarui pesanan:', error)
      setActionError(error.message || 'Gagal memperbarui pesanan.')
    } finally {
      setSaving(false)
    }
  }

  const openCancelForm = () => {
    if (!selectedBooking || !isEditable(selectedBooking.status)) return

    setCancelReason('')
    setActionError('')
    setShowEditForm(false)
    setShowPaymentForm(false)
    setShowCancelForm(true)
  }

  const cancelBooking = async (event) => {
    event.preventDefault()

    if (!selectedBooking || saving) return

    if (!isEditable(selectedBooking.status)) {
      return setActionError('Pesanan ini tidak dapat dibatalkan.')
    }

    setSaving(true)
    setActionError('')

    try {
      const { data, error } = await supabase.rpc(
        'admin_cancel_booking',
        {
          p_booking_id: selectedBooking.id,
          p_reason: cancelReason.trim() || null,
        }
      )

      if (error) throw error

      if (data?.success === false) {
        throw new Error(data.message || 'Gagal membatalkan pesanan.')
      }

      setShowCancelForm(false)
      await fetchBookings()
      await refreshSelectedBooking(selectedBooking.id)

      window.alert(data?.message || 'Pesanan berhasil dibatalkan.')
    } catch (error) {
      console.error('Gagal membatalkan pesanan:', error)
      setActionError(error.message || 'Gagal membatalkan pesanan.')
    } finally {
      setSaving(false)
    }
  }

  const verifyDP = async () => {
    if (!selectedBooking || saving) return

    if (selectedBooking.status !== 'pending') {
      return setActionError(
        'Status pesanan tidak memungkinkan verifikasi DP.'
      )
    }

    const pendingDP = selectedBooking.payments.filter(
      (p) => p.payment_type === 'dp' && p.status === 'pending'
    )

    if (!pendingDP.length) {
      return setActionError(
        'Tidak ditemukan pembayaran DP yang menunggu verifikasi.'
      )
    }

    if (!window.confirm('Verifikasi pembayaran DP ini?')) return

    setSaving(true)
    setActionError('')

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) throw authError
      if (!user) {
        throw new Error(
          'Sesi admin tidak ditemukan. Silakan login kembali.'
        )
      }

      for (const payment of pendingDP) {
        const { data, error } = await supabase
          .from('payments')
          .update({
            status: 'verified',
            verified_by: user.id,
            verified_at: new Date().toISOString(),
          })
          .eq('id', payment.id)
          .eq('status', 'pending')
          .select('id, status')

        if (error) throw error

        if (!data?.length) {
          throw new Error(
            'Pembayaran DP tidak berhasil diperbarui. Periksa status pembayaran dan izin admin.'
          )
        }
      }

      const { data: updatedBooking, error: bookingError } =
        await supabase
          .from('bookings')
          .update({ status: 'confirmed' })
          .eq('id', selectedBooking.id)
          .eq('status', 'pending')
          .select('id, status')

      if (bookingError) throw bookingError

      if (!updatedBooking?.length) {
        throw new Error(
          'DP berhasil diverifikasi, tetapi status booking belum berhasil diperbarui.'
        )
      }

      await fetchBookings()
      await refreshSelectedBooking(selectedBooking.id)

      window.alert('Pembayaran DP berhasil diverifikasi.')
    } catch (error) {
      console.error('Gagal memverifikasi DP:', error)
      setActionError(
        error.message || 'Gagal memverifikasi pembayaran DP.'
      )
      await fetchBookings()
    } finally {
      setSaving(false)
    }
  }

  const updateBookingStatus = async (booking, newStatus) => {
    if (!booking || saving) return

    const currentStatus = booking.status

    if (!allowedTransitions[currentStatus]?.includes(newStatus)) {
      return window.alert('Perubahan status tidak diizinkan.')
    }

    if (
      newStatus === 'completed' &&
      !isPaymentComplete(booking)
    ) {
      return window.alert(getPaymentCompletionMessage(booking))
    }

    if (
      !window.confirm(
        `Ubah status pesanan ${booking.booking_code} menjadi "${statusLabels[newStatus]}"?`
      )
    ) {
      return
    }

    setSaving(true)
    setActionError('')

    try {
      const { data, error } = await supabase
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', booking.id)
        .eq('status', currentStatus)
        .select('id, status')

      if (error) throw error

      if (!data?.length) {
        throw new Error(
          'Status tidak berhasil diperbarui. Data mungkin sudah berubah atau Anda tidak memiliki izin.'
        )
      }

      setBookings((current) =>
        current.map((item) =>
          item.id === booking.id
            ? { ...item, status: newStatus }
            : item
        )
      )

      setSelectedBooking((current) =>
        current?.id === booking.id
          ? { ...current, status: newStatus }
          : current
      )

      window.alert(
        `Status pesanan berhasil diubah menjadi "${statusLabels[newStatus]}".`
      )
    } catch (error) {
      console.error('Gagal mengubah status pesanan:', error)
      window.alert(
        error.message || 'Gagal mengubah status pesanan.'
      )
      await fetchBookings()
    } finally {
      setSaving(false)
    }
  }

  const recordPayment = async (event) => {
    event.preventDefault()

    if (!selectedBooking || saving) return

    if (!['confirmed', 'ongoing'].includes(selectedBooking.status)) {
      return setActionError(
        'Pelunasan tidak dapat dicatat pada status ini.'
      )
    }

    const amount = Number(paymentAmount)
    const remaining = getRemainingAmount(selectedBooking)

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > remaining
    ) {
      return setActionError('Nominal pembayaran tidak valid.')
    }

    setSaving(true)
    setActionError('')

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) throw authError

      if (!user) {
        throw new Error(
          'Sesi admin tidak ditemukan. Silakan login kembali.'
        )
      }

      const { error } = await supabase
        .from('payments')
        .insert({
          booking_id: selectedBooking.id,
          payment_type: 'remaining',
          method: paymentMethod,
          amount,
          status: 'verified',
          verified_by: user.id,
          verified_at: new Date().toISOString(),
        })

      if (error) throw error

      const { error: bookingError } = await supabase
        .from('bookings')
        .update({
          remaining_payment: Math.max(remaining - amount, 0),
        })
        .eq('id', selectedBooking.id)

      if (bookingError) throw bookingError

      setShowPaymentForm(false)
      setPaymentAmount('')

      await fetchBookings()
      await refreshSelectedBooking(selectedBooking.id)

      window.alert('Pembayaran berhasil dicatat.')
    } catch (error) {
      console.error('Gagal mencatat pembayaran:', error)
      setActionError(error.message || 'Gagal menyimpan pembayaran.')
      await fetchBookings()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#888888]">
            Pengelolaan Penyewaan
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111] md:text-3xl">
            Data Penyewaan
          </h1>
          <p className="mt-1 text-sm text-[#777777]">
            Kelola seluruh pemesanan dan jadwal penyewaan pelanggan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchBookings()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-semibold text-[#555555] transition hover:border-[#111111] disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw
            size={14}
            className={loading ? 'animate-spin' : ''}
          />
          Perbarui Data
        </button>
      </div>

      <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-[#F2F2F2] p-2 text-[#333333]">
            <Info size={18} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold text-[#222222]">
              Petunjuk Pengelolaan Penyewaan
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#777777]">
              Verifikasi DP sebelum pesanan dikonfirmasi. Catat pelunasan
              dan pastikan pembayaran lunas sebelum mengubah status menjadi
              Selesai.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {statusOptions.map(([status]) => (
                <StatusBadge key={status} status={status} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#111111]">
              Jadwal Penyewaan
            </h2>
            <p className="mt-1 text-xs text-[#888888]">
              Tampilkan seluruh tanggal atau pilih satu tanggal tertentu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedDate('all')}
              className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${
                selectedDate === 'all'
                  ? 'border-[#111111] bg-[#111111] text-white'
                  : 'border-[#E5E5E5] bg-white text-[#555555] hover:border-[#111111]'
              }`}
            >
              Semua Tanggal
            </button>

            <label className="relative">
              <CalendarDays
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#777777]"
              />
              <input
                aria-label="Filter tanggal penyewaan"
                type="date"
                value={selectedDate === 'all' ? '' : selectedDate}
                onChange={(e) =>
                  setSelectedDate(e.target.value || 'all')
                }
                className="rounded-lg border border-[#E5E5E5] bg-white py-2.5 pl-10 pr-3 text-sm font-medium text-[#333333] outline-none focus:border-[#111111]"
              />
            </label>
          </div>
        </div>

        <div className="mt-3 border-t border-[#EEEEEE] pt-3">
          <p className="text-xs text-[#777777]">
            {selectedDate === 'all'
              ? 'Menampilkan seluruh tanggal penyewaan.'
              : (
                <>
                  Menampilkan jadwal:{' '}
                  <span className="font-semibold text-[#222222]">
                    {formatDate(selectedDate)}
                  </span>
                </>
              )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-[#E5E5E5] bg-white p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#777777] md:text-sm">
                {label}
              </span>
              <div className="rounded-lg bg-[#F0F0F0] p-2 text-[#333333]">
                <Icon size={17} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-[#111111]">
              {value}
            </p>
          </div>
        ))}
      </div>

      {pageError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{pageError}</p>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#EEEEEE] p-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#111111]">
              Daftar Penyewaan
            </h2>
            <p className="mt-1 text-xs text-[#888888]">
              {filteredBookings.length} pemesanan ditemukan.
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
                placeholder="Cari kode, pelanggan, sepeda..."
                className="w-full rounded-lg border border-[#E5E5E5] bg-white py-2.5 pl-9 pr-3 text-sm text-[#111111] outline-none placeholder:text-[#AAAAAA] focus:border-[#111111] sm:w-64"
              />
            </div>

            <div className="relative">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full appearance-none rounded-lg border border-[#E5E5E5] bg-white py-2.5 pl-3 pr-9 text-sm text-[#333333] outline-none focus:border-[#111111] sm:w-44"
              >
                <option value="all">Semua Status</option>
                {statusOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#888888]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-[#F5F5F5]">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                {[
                  'Kode Penyewaan',
                  'Pelanggan',
                  'Sepeda',
                  'Jadwal Sewa',
                  'Total Biaya',
                  'Status',
                ].map((label) => (
                  <th key={label} className="px-5 py-3.5">
                    {label}
                  </th>
                ))}
                <th className="px-5 py-3.5 text-right">Tindakan</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#EEEEEE]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <LoaderCircle
                      size={26}
                      className="mx-auto animate-spin text-[#777777]"
                    />
                    <p className="mt-3 text-sm text-[#888888]">
                      Memuat seluruh data penyewaan...
                    </p>
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <div className="mx-auto mb-3 w-fit rounded-full bg-[#F0F0F0] p-3 text-[#888888]">
                      <CalendarDays size={22} />
                    </div>
                    <p className="text-sm font-semibold text-[#444444]">
                      {search || filterStatus !== 'all'
                        ? 'Data penyewaan tidak ditemukan'
                        : 'Belum ada penyewaan'}
                    </p>
                    <p className="mt-1 text-xs text-[#999999]">
                      {selectedDate === 'all'
                        ? 'Belum ada data pesanan.'
                        : `Tidak ada pemesanan pada tanggal ${formatDate(selectedDate)}.`}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition hover:bg-[#FAFAFA]"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-[#111111]">
                        {booking.booking_code}
                      </p>
                      <p className="mt-1 text-xs text-[#999999]">
                        {formatDate(booking.rental_date)}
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
                      <div className="space-y-1">
                        {booking.bikes.map((bike) => (
                          <div
                            key={bike.id}
                            className="flex items-center gap-2 text-sm text-[#555555]"
                          >
                            <Bike size={14} className="shrink-0" />
                            <span>
                              {bike.name} × {bike.quantity}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-[#444444]">
                        {formatTime(booking.start_time)} -{' '}
                        {getEndTime(
                          booking.start_time,
                          booking.duration_hours
                        )}
                      </p>
                      <p className="mt-1 text-xs text-[#999999]">
                        {booking.duration_hours} jam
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
                      <StatusSelect
                        booking={booking}
                        onChange={updateBookingStatus}
                        disabled={saving || loading}
                      />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openBooking(booking)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#333333]"
                      >
                        <Eye size={14} />
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#EEEEEE] px-5 py-3.5">
          <p className="text-xs text-[#999999]">
            Menampilkan {filteredBookings.length} dari{' '}
            {filteredByDate.length} penyewaan
            {selectedDate === 'all'
              ? ' pada seluruh tanggal'
              : ' pada tanggal pilihan'}
            . Tidak ada pembatasan empat data.
          </p>
        </div>
      </div>

      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm md:p-6"
          onClick={closeModal}
        >
          <div
            className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-[#F8F8F8] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#EEEEEE] bg-white px-5 py-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#999999]">
                  Detail Penyewaan
                </p>
                <h2 className="mt-1 text-lg font-bold text-[#111111]">
                  {selectedBooking.booking_code}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <StatusBadge status={selectedBooking.status} />
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg p-2 text-[#888888] hover:bg-[#F0F0F0]"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-[0.85fr_1.5fr]">
              <div className="space-y-3">
                <Section icon={ClipboardList} title="Status Pesanan">
                  <div className="mb-3">
                    <StatusBadge status={selectedBooking.status} />
                  </div>

                  <StatusInformation status={selectedBooking.status} />

                  {selectedBooking.status === 'ongoing' && (
                    <div
                      className={`mt-3 rounded-lg border p-3 text-xs ${
                        isPaymentComplete(selectedBooking)
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      <p className="font-bold">
                        {isPaymentComplete(selectedBooking)
                          ? 'Pembayaran sudah memenuhi syarat'
                          : 'Belum dapat diubah menjadi Selesai'}
                      </p>
                      <p className="mt-1">
                        {getPaymentCompletionMessage(selectedBooking)}
                      </p>
                    </div>
                  )}
                </Section>

                {isEditable(selectedBooking.status) && (
                  <Section icon={Pencil} title="Tindakan Pesanan">
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={openEditForm}
                        disabled={saving}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DDDDDD] px-3 py-3 text-sm font-semibold text-[#333333] hover:border-[#111111] hover:bg-[#F5F5F5]"
                      >
                        <Pencil size={15} />
                        Ubah Rincian Pesanan
                      </button>

                      <button
                        type="button"
                        onClick={openCancelForm}
                        disabled={saving}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        <Ban size={15} />
                        Batalkan Pesanan
                      </button>
                    </div>
                  </Section>
                )}

                <Section icon={Wallet} title="Ringkasan Pembayaran">
                  <div className="space-y-3">
                    <div className="flex justify-between gap-2 text-sm">
                      <span className="text-[#777777]">Total Biaya</span>
                      <span className="font-semibold text-[#333333]">
                        {formatRupiah(selectedBooking.total)}
                      </span>
                    </div>

                    <div className="flex justify-between gap-2 text-sm">
                      <span className="text-[#777777]">Sudah Dibayar</span>
                      <span className="font-semibold text-emerald-700">
                        {formatRupiah(getPaidAmount(selectedBooking))}
                      </span>
                    </div>

                    <div className="flex justify-between gap-2 border-t border-dashed border-[#DDDDDD] pt-3">
                      <span className="text-sm font-semibold text-[#444444]">
                        Sisa Pembayaran
                      </span>
                      <span className="text-base font-bold text-[#111111]">
                        {formatRupiah(getRemainingAmount(selectedBooking))}
                      </span>
                    </div>

                    <div className="flex justify-between gap-2 text-xs">
                      <span className="text-[#777777]">DP terverifikasi</span>
                      <span className="font-semibold text-[#444444]">
                        {formatRupiah(getVerifiedDPAmount(selectedBooking))} /{' '}
                        {formatRupiah(selectedBooking.dp_amount)}
                      </span>
                    </div>
                  </div>
                </Section>

                {selectedBooking.status === 'pending' && (
                  <Section
                    icon={CheckCircle2}
                    title="Verifikasi Pembayaran DP"
                  >
                    {selectedBooking.payments.some(
                      (p) =>
                        p.payment_type === 'dp' &&
                        p.status === 'pending'
                    ) ? (
                      <>
                        <p className="mt-2 text-xs text-[#777777]">
                          Periksa bukti pembayaran DP pelanggan sebelum
                          melakukan verifikasi.
                        </p>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={verifyDP}
                          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#111111] px-4 py-3 text-sm font-semibold text-white hover:bg-[#333333] disabled:opacity-50"
                        >
                          {saving ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <CheckCircle2 size={16} />
                          )}
                          Verifikasi Pembayaran DP
                        </button>
                      </>
                    ) : (
                      <p className="mt-2 rounded-lg bg-[#F5F5F5] p-3 text-xs text-[#777777]">
                        Belum ada pembayaran DP yang menunggu verifikasi.
                      </p>
                    )}
                  </Section>
                )}

                {['confirmed', 'ongoing'].includes(selectedBooking.status) &&
                  getRemainingAmount(selectedBooking) > 0 && (
                    <Section icon={CircleDollarSign} title="Pelunasan">
                      {!showPaymentForm ? (
                        <>
                          <p className="mt-2 text-xs text-[#777777]">
                            Catat pembayaran sisa biaya sewa pelanggan.
                          </p>

                          <button
                            type="button"
                            onClick={() => {
                              setPaymentAmount(
                                String(getRemainingAmount(selectedBooking))
                              )
                              setShowPaymentForm(true)
                              setActionError('')
                            }}
                            className="mt-3 w-full rounded-lg bg-[#111111] px-4 py-3 text-sm font-semibold text-white hover:bg-[#333333]"
                          >
                            + Catat Pelunasan
                          </button>
                        </>
                      ) : (
                        <form
                          onSubmit={recordPayment}
                          className="mt-3 space-y-3"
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
                              className="w-full rounded-lg border border-[#DDDDDD] bg-white px-3 py-3 text-sm outline-none focus:border-[#111111]"
                              placeholder="Masukkan nominal"
                            />

                            <p className="mt-1 text-xs text-[#777777]">
                              Sisa:{' '}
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
                              {[
                                {
                                  value: 'cash',
                                  label: 'Tunai',
                                  icon: Banknote,
                                },
                                {
                                  value: 'transfer',
                                  label: 'Transfer Bank',
                                  icon: Landmark,
                                },
                              ].map(({ value, label, icon: Icon }) => (
                                <button
                                  key={value}
                                  type="button"
                                  onClick={() => setPaymentMethod(value)}
                                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold ${
                                    paymentMethod === value
                                      ? 'border-[#111111] bg-[#111111] text-white'
                                      : 'border-[#DDDDDD] bg-white text-[#555555]'
                                  }`}
                                >
                                  <Icon size={15} />
                                  {label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => setShowPaymentForm(false)}
                              className="flex-1 rounded-lg border border-[#DDDDDD] bg-white px-3 py-2.5 text-xs font-semibold text-[#555555]"
                            >
                              Batal
                            </button>

                            <button
                              type="submit"
                              disabled={saving}
                              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#111111] px-3 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
                            >
                              {saving && (
                                <LoaderCircle
                                  size={14}
                                  className="animate-spin"
                                />
                              )}
                              Simpan
                            </button>
                          </div>
                        </form>
                      )}
                    </Section>
                  )}
              </div>

              <div className="space-y-3">
                <Section icon={Users} title="Informasi Pelanggan">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-[#999999]">
                        Nama Pelanggan
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#333333]">
                        {selectedBooking.customer}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#999999]">
                        Nomor Telepon
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#333333]">
                        {selectedBooking.phone}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="text-xs text-[#999999]">Email</p>
                      <p className="mt-1 break-all text-sm font-semibold text-[#333333]">
                        {selectedBooking.email || '-'}
                      </p>
                    </div>
                  </div>
                </Section>

                <Section icon={Bike} title="Rincian Penyewaan">
                  <div className="space-y-3">
                    {selectedBooking.bikes.map((bike) => (
                      <div
                        key={bike.id}
                        className="flex items-center justify-between gap-3 border-b border-[#EEEEEE] pb-3 last:border-0 last:pb-0"
                      >
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-[#F2F2F2] p-2 text-[#555555]">
                            <Bike size={17} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-[#333333]">
                              {bike.name}
                            </p>
                            <p className="mt-0.5 text-xs text-[#999999]">
                              {bike.quantity} sepeda
                            </p>
                          </div>
                        </div>

                        <p className="text-sm font-semibold text-[#333333]">
                          {formatRupiah(bike.unit_price * bike.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#EEEEEE] pt-4">
                    {[
                      ['Tanggal Sewa', formatDate(selectedBooking.rental_date)],
                      ['Durasi', `${selectedBooking.duration_hours} jam`],
                      ['Jam Mulai', formatTime(selectedBooking.start_time)],
                      [
                        'Jam Selesai',
                        getEndTime(
                          selectedBooking.start_time,
                          selectedBooking.duration_hours
                        ),
                      ],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-xs text-[#999999]">{label}</p>
                        <p className="mt-1 text-sm font-semibold text-[#333333]">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {selectedBooking.notes && (
                    <div className="mt-4 border-t border-[#EEEEEE] pt-3">
                      <p className="text-xs text-[#999999]">
                        Catatan Pesanan
                      </p>
                      <p className="mt-1 whitespace-pre-line text-sm text-[#444444]">
                        {selectedBooking.notes}
                      </p>
                    </div>
                  )}
                </Section>

                <Section icon={Receipt} title="Riwayat Pembayaran">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs text-[#999999]">
                      {selectedBooking.payments.length} transaksi
                    </span>
                  </div>

                  <div className="space-y-3">
                    {selectedBooking.payments.length === 0 ? (
                      <p className="py-3 text-center text-xs text-[#999999]">
                        Belum ada pembayaran.
                      </p>
                    ) : (
                      selectedBooking.payments.map((payment) => (
                        <div
                          key={payment.id}
                          className="rounded-lg border border-[#EEEEEE] p-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-bold text-[#333333]">
                                {payment.payment_type === 'dp'
                                  ? 'Uang Muka (DP)'
                                  : 'Pelunasan'}
                              </p>

                              <p className="mt-1 text-xs text-[#999999]">
                                {payment.created_at
                                  ? new Date(payment.created_at).toLocaleString('id-ID')
                                  : '-'}
                              </p>
                            </div>

                            <StatusBadge status={payment.status} />
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs text-[#777777]">
                              {payment.method === 'cash' ? (
                                <Banknote size={15} />
                              ) : (
                                <Landmark size={15} />
                              )}
                              {paymentMethodLabels[payment.method] ||
                                payment.method}
                            </div>

                            <p className="text-sm font-bold text-[#111111]">
                              {formatRupiah(payment.amount)}
                            </p>
                          </div>

                          {payment.proof_url && (
                            <a
                              href={payment.proof_url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-3 inline-block text-xs font-semibold text-[#333333] underline"
                            >
                              Lihat Bukti Pembayaran
                            </a>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </Section>

                {isPaymentComplete(selectedBooking) && (
                  <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
                    <CheckCircle2 size={20} />
                    <div>
                      <p className="text-sm font-bold">
                        Pembayaran Telah Lunas
                      </p>
                      <p className="mt-1 text-xs">
                        DP dan seluruh pembayaran telah terverifikasi.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <ErrorMessage className="mx-4 mb-4 text-sm">
              {actionError}
            </ErrorMessage>

            <div className="sticky bottom-0 border-t border-[#EEEEEE] bg-white px-5 py-3">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="w-full rounded-lg border border-[#E5E5E5] px-4 py-3 text-sm font-semibold text-[#555555] hover:bg-[#F5F5F5] disabled:opacity-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditForm && selectedBooking && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm"
          onClick={() => !saving && setShowEditForm(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EEEEEE] px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-[#111111]">
                  Ubah Rincian Pesanan
                </h2>
                <p className="mt-1 text-xs text-[#888888]">
                  {selectedBooking.booking_code}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowEditForm(false)}
                disabled={saving}
                className="rounded-lg p-2 text-[#888888] hover:bg-[#F5F5F5]"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={saveBookingChanges}
              className="space-y-4 p-5"
            >
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <CalendarClock size={16} />
                  <h3 className="text-sm font-bold text-[#222222]">
                    Jadwal Penyewaan
                  </h3>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#555555]">
                      Tanggal
                    </label>
                    <input
                      type="date"
                      required
                      min={toLocalDateString(new Date())}
                      value={editForm.rental_date}
                      onChange={(e) =>
                        setEditForm((c) => ({
                          ...c,
                          rental_date: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-[#DDDDDD] px-3 py-2.5 text-sm outline-none focus:border-[#111111]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#555555]">
                        Jam Mulai
                      </label>
                      <input
                        type="time"
                        required
                        min="06:00"
                        max="22:00"
                        value={editForm.start_time}
                        onChange={(e) =>
                          setEditForm((c) => ({
                            ...c,
                            start_time: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-[#DDDDDD] px-3 py-2.5 text-sm outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#555555]">
                        Durasi
                      </label>
                      <select
                        required
                        value={editForm.duration_hours}
                        onChange={(e) =>
                          setEditForm((c) => ({
                            ...c,
                            duration_hours: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-[#DDDDDD] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#111111]"
                      >
                        <option value="">Pilih durasi</option>
                        {rentalRates.map((rate) => (
                          <option
                            key={rate.id}
                            value={String(rate.duration_hours)}
                          >
                            {rate.duration_label ||
                              `${rate.duration_hours} Jam`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#EEEEEE] pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Bike size={16} />
                      <h3 className="text-sm font-bold text-[#222222]">
                        Pilihan Sepeda
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-[#888888]">
                      {editForm.bike_ids.length} sepeda dipilih
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={fetchAvailableBikes}
                    disabled={availabilityLoading}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#555555] hover:text-black disabled:opacity-50"
                  >
                    <RefreshCw
                      size={13}
                      className={availabilityLoading ? 'animate-spin' : ''}
                    />
                    Perbarui
                  </button>
                </div>

                {availabilityLoading ? (
                  <div className="py-6 text-center">
                    <LoaderCircle
                      size={22}
                      className="mx-auto animate-spin text-[#777777]"
                    />
                    <p className="mt-2 text-xs text-[#999999]">
                      Memeriksa ketersediaan...
                    </p>
                  </div>
                ) : availableBikes.length === 0 ? (
                  <p className="rounded-lg bg-[#F5F5F5] p-4 text-center text-xs text-[#888888]">
                    Pilih tanggal, jam, dan durasi untuk melihat sepeda.
                  </p>
                ) : (
                  <div className="max-h-52 space-y-2 overflow-y-auto">
                    {availableBikes.map((bike) => {
                      const checked = editForm.bike_ids.includes(bike.id)
                      const unavailable =
                        bike.available_count <= 0 && !bike.is_current

                      return (
                        <label
                          key={bike.id}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3 transition ${
                            checked
                              ? 'border-[#111111] bg-[#F5F5F5]'
                              : unavailable
                                ? 'border-[#EEEEEE] bg-[#FAFAFA] opacity-60'
                                : 'border-[#E5E5E5] hover:border-[#AAAAAA]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={unavailable || saving}
                              onChange={() => toggleBike(bike.id)}
                              className="h-4 w-4 accent-black"
                            />

                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#333333]">
                                {bike.name}
                              </p>
                              <p className="mt-0.5 text-xs text-[#888888]">
                                {bike.is_current
                                  ? 'Sepeda pesanan saat ini'
                                  : bike.available_count > 0
                                    ? `${bike.available_count} unit tersedia`
                                    : 'Tidak tersedia'}
                              </p>
                            </div>
                          </div>

                          {checked && (
                            <CheckCircle2
                              size={17}
                              className="shrink-0 text-[#222222]"
                            />
                          )}
                        </label>
                      )
                    })}
                  </div>
                )}

                <p className="mt-2 text-[11px] text-[#999999]">
                  Ketersediaan akhir akan diperiksa kembali oleh database
                  saat disimpan.
                </p>
              </div>

              <ErrorMessage>{actionError}</ErrorMessage>

              <div className="flex gap-2 border-t border-[#EEEEEE] pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditForm(false)}
                  disabled={saving}
                  className="flex-1 rounded-lg border border-[#DDDDDD] px-3 py-3 text-sm font-semibold text-[#555555] hover:bg-[#F5F5F5]"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    availabilityLoading ||
                    rentalRates.length === 0
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#111111] px-3 py-3 text-sm font-semibold text-white hover:bg-[#333333] disabled:opacity-50"
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCancelForm && selectedBooking && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm"
          onClick={() => !saving && setShowCancelForm(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EEEEEE] px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-[#111111]">
                  Batalkan Pesanan
                </h2>
                <p className="mt-1 text-xs text-[#888888]">
                  {selectedBooking.booking_code}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCancelForm(false)}
                disabled={saving}
                className="rounded-lg p-2 text-[#888888] hover:bg-[#F5F5F5]"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={cancelBooking} className="space-y-4 p-5">
              <div className="rounded-lg bg-[#F7F7F7] p-3">
                <p className="text-sm font-semibold text-[#333333]">
                  Apakah Anda yakin ingin membatalkan pesanan ini?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#777777]">
                  Status pesanan akan menjadi Dibatalkan. Riwayat pesanan
                  dan pembayaran tetap tersimpan.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#555555]">
                  Alasan Pembatalan
                </label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder="Masukkan alasan pembatalan (opsional)"
                  className="w-full resize-none rounded-lg border border-[#DDDDDD] px-3 py-3 text-sm outline-none focus:border-[#111111]"
                />
              </div>

              <ErrorMessage>{actionError}</ErrorMessage>

              <div className="flex gap-2 border-t border-[#EEEEEE] pt-4">
                <button
                  type="button"
                  onClick={() => setShowCancelForm(false)}
                  disabled={saving}
                  className="flex-1 rounded-lg border border-[#DDDDDD] px-3 py-3 text-sm font-semibold text-[#555555] hover:bg-[#F5F5F5]"
                >
                  Kembali
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  Ya, Batalkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Bookings
