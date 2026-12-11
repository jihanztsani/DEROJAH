
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Plus,
  Search,
  Bike,
  Pencil,
  Archive,
  X,
  Upload,
  ImagePlus,
  ChevronDown,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

const BUCKET_NAME = 'bike-images'
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const emptyForm = {
  name: '',
  description: '',
  imageFile: null,
  image_url: '',
}

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function BikeManagement() {
  const [bikes, setBikes] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('active')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState('')
  const [formError, setFormError] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingBike, setEditingBike] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [imagePreview, setImagePreview] = useState('')

  const [archiveTarget, setArchiveTarget] = useState(null)

  const fileInputRef = useRef(null)
  const previewUrlRef = useRef('')

  // Mengambil kategori dan unit sepeda dari Supabase
  const fetchBikes = useCallback(async () => {
    setLoading(true)
    setPageError('')

    const { data, error } = await supabase
      .from('bikes')
      .select(`
        id,
        name,
        slug,
        description,
        image_url,
        is_active,
        sort_order,
        bike_units (
          id,
          status
        )
      `)
      .order('sort_order', { ascending: true })

    if (error) {
      setPageError(error.message)
      setBikes([])
    } else {
      setBikes(data || [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    fetchBikes()
  }, [fetchBikes])

  // Menghitung jumlah unit fisik
  const getUnitCounts = (bike) => {
    const units = bike.bike_units || []

    return {
      total: units.length,
      available: units.filter((unit) => unit.status === 'available').length,
      rented: units.filter((unit) => unit.status === 'rented').length,
      maintenance: units.filter((unit) => unit.status === 'maintenance').length,
      unavailable: units.filter((unit) => unit.status === 'unavailable').length,
    }
  }

  const activeBikes = bikes.filter((bike) => bike.is_active)
  const archivedBikes = bikes.filter((bike) => !bike.is_active)

  const totalUnits = bikes.reduce(
    (total, bike) => total + (bike.bike_units?.length || 0),
    0
  )

  const filteredBikes = bikes.filter((bike) => {
    const matchesSearch = bike.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && bike.is_active) ||
      (filter === 'archived' && !bike.is_active)

    return matchesSearch && matchesFilter
  })

  // Membersihkan URL preview lokal
  const clearPreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = ''
    }
  }

  const openAddModal = () => {
    clearPreview()
    setEditingBike(null)
    setForm(emptyForm)
    setImagePreview('')
    setFormError('')
    setModalOpen(true)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const openEditModal = (bike) => {
    clearPreview()

    setEditingBike(bike)
    setForm({
      name: bike.name || '',
      description: bike.description || '',
      imageFile: null,
      image_url: bike.image_url || '',
    })
    setImagePreview(bike.image_url || '')
    setFormError('')
    setModalOpen(true)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const closeModal = () => {
    if (saving) return

    clearPreview()
    setModalOpen(false)
    setEditingBike(null)
    setForm(emptyForm)
    setImagePreview('')
    setFormError('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Validasi dan preview foto
  const handleImageChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      setFormError('Format foto harus JPG, PNG, atau WEBP.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setFormError('Ukuran foto maksimal 5 MB.')
      event.target.value = ''
      return
    }

    clearPreview()

    const previewUrl = URL.createObjectURL(file)
    previewUrlRef.current = previewUrl

    setForm((prev) => ({
      ...prev,
      imageFile: file,
    }))

    setImagePreview(previewUrl)
    setFormError('')
  }

  // Upload foto ke Supabase Storage
  const uploadBikeImage = async (file, slug) => {
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const filePath = `${slug}/${crypto.randomUUID()}.${extension}`

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: false,
      })

    if (error) throw error

    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath)

    return data.publicUrl
  }

  // Menyimpan kategori sepeda
  const handleSubmit = async (event) => {
    event.preventDefault()

    if (saving) return

    const name = form.name.trim()

    if (!name) {
      setFormError('Nama sepeda sepeda wajib diisi.')
      return
    }

    if (!editingBike && !form.imageFile) {
      setFormError('Silakan unggah foto sepeda.')
      return
    }

    setSaving(true)
    setFormError('')

    let uploadedImageUrl = null

    try {
      const slug = createSlug(name)

      if (!slug) {
        throw new Error('Nama sepeda tidak dapat dijadikan slug.')
      }

      // Periksa apakah slug sudah digunakan kategori lain
      const { data: existingBike, error: slugError } = await supabase
        .from('bikes')
        .select('id')
        .eq('slug', slug)
        .neq(
          'id',
          editingBike?.id || '00000000-0000-0000-0000-000000000000'
        )
        .maybeSingle()

      if (slugError) throw slugError

      if (existingBike) {
        throw new Error(
          'Nama sepeda tersebut sudah digunakan. Silakan gunakan nama lain.'
        )
      }

      let imageUrl = form.image_url || null

      if (form.imageFile) {
        uploadedImageUrl = await uploadBikeImage(form.imageFile, slug)
        imageUrl = uploadedImageUrl
      }

      const bikeData = {
        name,
        slug,
        description: form.description.trim() || null,
        image_url: imageUrl,
      }

      let result

      if (editingBike) {
        result = await supabase
          .from('bikes')
          .update(bikeData)
          .eq('id', editingBike.id)
          .select()
          .single()
      } else {
        result = await supabase
          .from('bikes')
          .insert({
            ...bikeData,
            is_active: true,
            sort_order: bikes.length + 1,
          })
          .select()
          .single()
      }

      if (result.error) throw result.error

      clearPreview()
      setModalOpen(false)
      setEditingBike(null)
      setForm(emptyForm)
      setImagePreview('')

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      await fetchBikes()
    } catch (error) {
      // Hapus foto baru jika penyimpanan database gagal
      if (uploadedImageUrl) {
        const marker = `/storage/v1/object/public/${BUCKET_NAME}/`
        const filePath = uploadedImageUrl.split(marker)[1]

        if (filePath) {
          await supabase.storage
            .from(BUCKET_NAME)
            .remove([decodeURIComponent(filePath)])
        }
      }

      setFormError(error.message || 'Gagal menyimpan kategori sepeda.')
    } finally {
      setSaving(false)
    }
  }

  // Arsipkan kategori tanpa menghapus riwayat transaksi
  const handleArchive = async () => {
    if (!archiveTarget || saving) return

    setSaving(true)
    setPageError('')

    const { error } = await supabase
      .from('bikes')
      .update({ is_active: false })
      .eq('id', archiveTarget.id)

    if (error) {
      setPageError(error.message)
    } else {
      setArchiveTarget(null)
      await fetchBikes()
    }

    setSaving(false)
  }

  // Mengaktifkan kembali kategori
  const handleRestore = async (bike) => {
    setPageError('')

    const { error } = await supabase
      .from('bikes')
      .update({ is_active: true })
      .eq('id', bike.id)

    if (error) {
      setPageError(error.message)
      return
    }

    await fetchBikes()
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Judul halaman */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#777777]">
            INVENTARIS
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111111]">
            Manajemen Sepeda
          </h1>

          <p className="mt-2 text-sm text-[#777777]">
            Kelola kategori, foto, dan jumlah unit sepeda.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111111] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#333333]"
        >
          <Plus size={18} />
          Tambah Kategori
        </button>
      </div>

      {/* Ringkasan */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Total Kategori', value: bikes.length },
          { label: 'Kategori Aktif', value: activeBikes.length },
          { label: 'Kategori Diarsipkan', value: archivedBikes.length },
          { label: 'Total Unit Fisik', value: totalUnits },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[#E5E5E5] bg-white p-5"
          >
            <p className="text-xs font-medium text-[#888888]">
              {item.label}
            </p>
            <p className="mt-2 text-2xl font-bold text-[#111111]">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Error halaman */}
      {pageError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{pageError}</p>
        </div>
      )}

      {/* Pencarian dan filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#999999]"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari kategori sepeda..."
            className="w-full rounded-xl border border-[#E5E5E5] bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-[#111111]"
          />
        </div>

        <div className="relative w-full sm:w-56">
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="w-full appearance-none rounded-xl border border-[#E5E5E5] bg-white px-4 py-3 text-sm outline-none focus:border-[#111111]"
          >
            <option value="active">Kategori Aktif</option>
            <option value="archived">Kategori Diarsipkan</option>
            <option value="all">Semua Kategori</option>
          </select>

          <ChevronDown
            size={17}
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#888888]"
          />
        </div>
      </div>

      {/* Daftar kategori */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5E5E5] bg-white py-20">
          <LoaderCircle size={30} className="animate-spin text-[#777777]" />
          <p className="mt-4 text-sm text-[#888888]">
            Memuat data sepeda...
          </p>
        </div>
      ) : filteredBikes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D5D5D5] bg-white py-16 text-center">
          <Bike size={38} className="mx-auto text-[#AAAAAA]" />

          <h3 className="mt-4 font-semibold text-[#222222]">
            {search ? 'Kategori tidak ditemukan' : 'Belum ada kategori sepeda'}
          </h3>

          <p className="mt-2 text-sm text-[#888888]">
            {search
              ? 'Coba kata kunci pencarian lainnya.'
              : 'Tambahkan kategori sepeda untuk mulai mengelola inventaris.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredBikes.map((bike) => {
            const counts = getUnitCounts(bike)

            return (
              <div
                key={bike.id}
                className="group overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white transition hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5"
              >
                <div className="relative h-52 overflow-hidden bg-[#F0F0F0]">
                  {bike.image_url ? (
                    <img
                      src={bike.image_url}
                      alt={bike.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Bike size={48} className="text-[#AAAAAA]" />
                    </div>
                  )}

                  <span
                    className={`absolute left-4 top-4 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                      bike.is_active
                        ? 'border-[#D8D8D8] bg-white text-[#222222]'
                        : 'border-[#CCCCCC] bg-[#EEEEEE] text-[#777777]'
                    }`}
                  >
                    {bike.is_active ? 'Aktif' : 'Diarsipkan'}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[#111111]">
                        {bike.name}
                      </h3>

                      {bike.description && (
                        <p className="mt-1 line-clamp-2 text-sm text-[#888888]">
                          {bike.description}
                        </p>
                      )}
                    </div>

                    <Bike size={19} className="shrink-0 text-[#999999]" />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#EEEEEE] pt-4">
                    <div className="rounded-lg bg-[#F7F7F7] p-3">
                      <p className="text-[11px] text-[#888888]">Total Unit</p>
                      <p className="mt-1 font-bold text-[#222222]">
                        {counts.total}
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#F7F7F7] p-3">
                      <p className="text-[11px] text-[#888888]">Tersedia</p>
                      <p className="mt-1 font-bold text-[#222222]">
                        {counts.available}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#888888]">
                    <span>Disewa: {counts.rented}</span>
                    <span>Perbaikan: {counts.maintenance}</span>
                    <span>Tidak tersedia: {counts.unavailable}</span>
                  </div>

                  <div className="mt-5 flex gap-2 border-t border-[#EEEEEE] pt-4">
                    {bike.is_active ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditModal(bike)}
                          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#E5E5E5] py-2.5 text-xs font-semibold text-[#333333] transition hover:border-[#111111] hover:bg-[#F5F5F5]"
                        >
                          <Pencil size={15} />
                          Ubah
                        </button>

                        <button
                          type="button"
                          onClick={() => setArchiveTarget(bike)}
                          className="flex items-center justify-center gap-2 rounded-lg border border-[#E5E5E5] px-4 py-2.5 text-xs font-semibold text-[#666666] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                        >
                          <Archive size={15} />
                          Arsipkan
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRestore(bike)}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#E5E5E5] py-2.5 text-xs font-semibold text-[#333333] transition hover:border-[#111111] hover:bg-[#F5F5F5]"
                      >
                        Aktifkan Kembali
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal tambah / ubah kategori */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EEEEEE] px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-[#111111]">
                  {editingBike ? 'Ubah Kategori Sepeda' : 'Tambah Kategori Sepeda'}
                </h2>

                <p className="mt-1 text-xs text-[#888888]">
                  Lengkapi informasi kategori sepeda.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-[#888888] transition hover:bg-[#F0F0F0] disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">

              {/* Foto sepeda */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#222222]">
                  Foto Sepeda
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#CCCCCC] bg-[#F8F8F8] transition hover:border-[#111111] disabled:opacity-60"
                >
                  {imagePreview ? (
                    <div className="relative h-48 w-full">
                      <img
                        src={imagePreview}
                        alt="Pratinjau sepeda"
                        className="h-full w-full object-cover"
                      />

                      <span className="absolute bottom-3 right-3 flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#222222] shadow">
                        <Upload size={14} />
                        Ganti Foto
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-10">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EAEAEA] text-[#222222]">
                        <ImagePlus size={23} />
                      </div>

                      <p className="mt-3 text-sm font-semibold text-[#222222]">
                        Unggah foto sepeda
                      </p>

                      <p className="mt-1 text-xs text-[#888888]">
                        JPG, PNG, WEBP (maks. 5 MB)
                      </p>
                    </div>
                  )}
                </button>
              </div>

              {/* Nama sepeda */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#222222]">
                  Nama sepeda
                </label>

                <input
                  type="text"
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Contoh: Mountain Bike"
                  className="w-full rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm outline-none focus:border-[#111111]"
                />
              </div>

              {/* Deskripsi opsional */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#222222]">
                  Deskripsi <span className="font-normal text-[#999999]">(Opsional)</span>
                </label>

                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Deskripsi kategori sepeda..."
                  className="w-full resize-none rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm outline-none focus:border-[#111111]"
                />
              </div>

              {/* Informasi harga */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#F8F8F8] p-4">
                <p className="text-sm font-semibold text-[#333333]">
                  Ketentuan Harga
                </p>

                <p className="mt-1 text-xs leading-5 text-[#888888]">
                  Harga tidak perlu diatur di sini. Semua kategori sepeda
                  menggunakan tarif weekday dan weekend yang dikelola
                  secara terpusat.
                </p>
              </div>

              {/* Error form */}
              {formError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <p>{formError}</p>
                </div>
              )}

              {/* Tombol */}
              <div className="flex gap-3 border-t border-[#EEEEEE] pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm font-semibold text-[#555555] transition hover:bg-[#F5F5F5] disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#111111] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}

                  {saving
                    ? 'Menyimpan...'
                    : editingBike
                      ? 'Simpan Perubahan'
                      : 'Tambah Kategori'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Konfirmasi arsip */}
      {archiveTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EEEEEE] text-[#222222]">
              <Archive size={22} />
            </div>

            <h2 className="mt-4 text-xl font-bold text-[#111111]">
              Arsipkan Kategori?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#777777]">
              Kategori{' '}
              <span className="font-semibold text-[#222222]">
                {archiveTarget.name}
              </span>{' '}
              tidak akan ditampilkan di katalog publik. Data dan riwayat
              transaksinya tetap disimpan.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setArchiveTarget(null)}
                disabled={saving}
                className="flex-1 rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm font-semibold text-[#555555]"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleArchive}
                disabled={saving}
                className="flex-1 rounded-xl bg-[#111111] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving ? 'Memproses...' : 'Ya, Arsipkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BikeManagement
