
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Plus,
  Search,
  Bike,
  Pencil,
  X,
  Upload,
  ImagePlus,
  LoaderCircle,
  AlertCircle,
  Trash2,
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

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const [pageError, setPageError] = useState('')
  const [formError, setFormError] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingBike, setEditingBike] = useState(null)

  const [form, setForm] = useState(emptyForm)
  const [imagePreview, setImagePreview] = useState('')

  const fileInputRef = useRef(null)
  const previewUrlRef = useRef('')

  // ==========================================
  // MENGAMBIL DATA SEPEDA
  // ==========================================

  const fetchBikes = useCallback(async () => {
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
          sort_order
        `)
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true })

      if (error) throw error

      setBikes(data || [])
    } catch (error) {
      setPageError(
        error.message || 'Gagal mengambil data sepeda.'
      )
      setBikes([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBikes()
  }, [fetchBikes])

  // ==========================================
  // PENCARIAN
  // ==========================================

  const filteredBikes = bikes.filter((bike) =>
    bike.name.toLowerCase().includes(search.toLowerCase().trim())
  )

  // ==========================================
  // MEMBERSIHKAN PREVIEW FOTO
  // ==========================================

  const clearPreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = ''
    }
  }

  // ==========================================
  // MEMBUKA MODAL TAMBAH
  // ==========================================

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

  // ==========================================
  // MEMBUKA MODAL EDIT
  // ==========================================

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

  // ==========================================
  // MENUTUP MODAL
  // ==========================================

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

  // ==========================================
  // MEMILIH FOTO
  // ==========================================

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      setFormError(
        'Format foto harus JPG, PNG, atau WEBP.'
      )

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

  // ==========================================
  // UPLOAD FOTO KE SUPABASE STORAGE
  // ==========================================

  const uploadBikeImage = async (file, slug) => {
    const extension =
      file.name.split('.').pop()?.toLowerCase() || 'jpg'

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

  // ==========================================
  // MENGHAPUS FOTO JIKA PROSES GAGAL
  // ==========================================

  const removeUploadedImage = async (imageUrl) => {
    if (!imageUrl) return

    try {
      const marker =
        `/storage/v1/object/public/${BUCKET_NAME}/`

      const filePath = imageUrl.split(marker)[1]

      if (!filePath) return

      await supabase.storage
        .from(BUCKET_NAME)
        .remove([decodeURIComponent(filePath)])
    } catch (error) {
      console.error('Gagal membersihkan foto:', error)
    }
  }

  // ==========================================
  // MEMERIKSA SLUG DUPLIKAT
  // ==========================================

  const checkDuplicateSlug = async (slug) => {
    let query = supabase
      .from('bikes')
      .select('id')
      .eq('slug', slug)

    if (editingBike) {
      query = query.neq('id', editingBike.id)
    }

    const { data, error } = await query.maybeSingle()

    if (error) throw error

    if (data) {
      throw new Error('Nama sepeda sudah digunakan.')
    }
  }

  // ==========================================
  // MENGAMBIL SORT ORDER TERBESAR
  // ==========================================

  const getNextSortOrder = async () => {
    const { data, error } = await supabase
      .from('bikes')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) throw error

    return Number(data?.sort_order || 0) + 1
  }

  // ==========================================
  // VERIFIKASI UNIT OTOMATIS
  // ==========================================

  const verifyCreatedUnit = async (bikeId) => {
    const { data, error } = await supabase
      .from('bike_units')
      .select('id, unit_code, status')
      .eq('bike_id', bikeId)
      .limit(1)
      .maybeSingle()

    if (error) {
      throw new Error(
        `Sepeda tersimpan, tetapi unit belum dapat diverifikasi: ${error.message}`
      )
    }

    if (!data) {
      throw new Error(
        'Sepeda tersimpan, tetapi unit otomatis belum ditemukan. Hubungi pengelola sistem.'
      )
    }

    if (data.status !== 'available') {
      throw new Error(
        `Unit berhasil dibuat, tetapi statusnya ${data.status}. Periksa inventaris sepeda.`
      )
    }

    return data
  }

  // ==========================================
  // TAMBAH DAN UBAH SEPEDA
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (saving) return

    const name = form.name.trim()
    const description = form.description.trim()

    if (!name) {
      setFormError('Nama sepeda wajib diisi.')
      return
    }

    const slug = createSlug(name)

    if (!slug) {
      setFormError(
        'Nama sepeda tidak dapat dijadikan slug.'
      )
      return
    }

    if (!editingBike && !form.imageFile) {
      setFormError('Silakan unggah foto sepeda.')
      return
    }

    setSaving(true)
    setFormError('')

    let uploadedImageUrl = null
    let bikeInserted = false

    try {
      // Periksa nama/slug duplikat
      await checkDuplicateSlug(slug)

      // Upload foto baru jika dipilih
      let imageUrl = form.image_url || null

      if (form.imageFile) {
        uploadedImageUrl = await uploadBikeImage(
          form.imageFile,
          slug
        )

        imageUrl = uploadedImageUrl
      }

      // Data sepeda
      const bikeData = {
        name,
        slug,
        description: description || null,
        image_url: imageUrl,
      }

      // ========================================
      // EDIT SEPEDA
      // ========================================

      if (editingBike) {
        const { error } = await supabase
          .from('bikes')
          .update(bikeData)
          .eq('id', editingBike.id)

        if (error) throw error
      }

      // ========================================
      // TAMBAH SEPEDA
      // ========================================

      else {
        const nextSortOrder = await getNextSortOrder()

        const { data: insertedBike, error: insertError } =
          await supabase
            .from('bikes')
            .insert({
              ...bikeData,
              is_active: true,
              sort_order: nextSortOrder,
            })
            .select('id, name')
            .single()

        if (insertError) throw insertError

        if (!insertedBike?.id) {
          throw new Error(
            'Data sepeda tidak berhasil dikonfirmasi.'
          )
        }

        bikeInserted = true

        // Trigger Supabase otomatis membuat bike_unit.
        // Tidak melakukan insert unit lagi dari React.
        await verifyCreatedUnit(insertedBike.id)
      }

      // ========================================
      // BERHASIL
      // ========================================

      clearPreview()

      setModalOpen(false)
      setEditingBike(null)
      setForm(emptyForm)
      setImagePreview('')
      setFormError('')

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      await fetchBikes()
    } catch (error) {
      // Jangan hapus foto jika sepeda sudah tersimpan.
      // Ini mencegah image_url menjadi rusak.
      if (uploadedImageUrl && !bikeInserted) {
        await removeUploadedImage(uploadedImageUrl)
      }

      setFormError(
        error.message || 'Gagal menyimpan data sepeda.'
      )
    } finally {
      setSaving(false)
    }
  }

  // ==========================================
  // HAPUS SEPEDA (SOFT DELETE)
  // ==========================================

  const handleDelete = async (bike) => {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus sepeda "${bike.name}"? Sepeda tidak akan tampil lagi di katalog aktif.`
    )

    if (!confirmed) return

    setDeletingId(bike.id)
    setPageError('')

    try {
      const { error } = await supabase
        .from('bikes')
        .update({
          is_active: false,
        })
        .eq('id', bike.id)

      if (error) throw error

      await fetchBikes()
    } catch (error) {
      setPageError(
        `Gagal menghapus sepeda: ${error.message}`
      )
    } finally {
      setDeletingId(null)
    }
  }

  // ==========================================
  // TAMPILAN
  // ==========================================

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#777777]">
            INVENTARIS
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111111]">
            Manajemen Sepeda
          </h1>

          <p className="mt-2 text-sm text-[#777777]">
            Kelola daftar sepeda, foto, dan informasi sepeda.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111111] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#333333]"
        >
          <Plus size={18} />
          Tambah Sepeda
        </button>
      </div>

      {/* TOTAL SEPEDA */}
      <div className="rounded-2xl border border-[#E5E5E5] bg-white p-5">
        <p className="text-xs font-medium text-[#888888]">
          Total Sepeda
        </p>

        <p className="mt-2 text-2xl font-bold text-[#111111]">
          {bikes.length}
        </p>
      </div>

      {/* ERROR */}
      {pageError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{pageError}</p>
        </div>
      )}

      {/* PENCARIAN */}
      <div className="relative w-full sm:max-w-sm">
        <Search
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#999999]"
        />

        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari sepeda..."
          className="w-full rounded-xl border border-[#E5E5E5] bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-[#111111]"
        />
      </div>

      {/* DAFTAR SEPEDA */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5E5E5] bg-white py-20">
          <LoaderCircle
            size={30}
            className="animate-spin text-[#777777]"
          />

          <p className="mt-4 text-sm text-[#888888]">
            Memuat data sepeda...
          </p>
        </div>
      ) : filteredBikes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D5D5D5] bg-white py-16 text-center">
          <Bike
            size={38}
            className="mx-auto text-[#AAAAAA]"
          />

          <h3 className="mt-4 font-semibold text-[#222222]">
            {search
              ? 'Sepeda tidak ditemukan'
              : 'Belum ada sepeda'}
          </h3>

          <p className="mt-2 text-sm text-[#888888]">
            {search
              ? 'Coba kata kunci pencarian lainnya.'
              : 'Tambahkan sepeda untuk mulai mengelola katalog.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredBikes.map((bike) => (
            <div
              key={bike.id}
              className="group overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white transition hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5"
            >
              <div className="h-52 overflow-hidden bg-[#F0F0F0]">
                {bike.image_url ? (
                  <img
                    src={bike.image_url}
                    alt={bike.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Bike
                      size={48}
                      className="text-[#AAAAAA]"
                    />
                  </div>
                )}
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

                  <Bike
                    size={19}
                    className="shrink-0 text-[#999999]"
                  />
                </div>

                {/* TOMBOL UBAH DAN HAPUS */}
                <div className="mt-5 flex gap-2 border-t border-[#EEEEEE] pt-4">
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
                    disabled={deletingId !== null}
                    onClick={() => handleDelete(bike)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === bike.id ? (
                      <LoaderCircle
                        size={15}
                        className="animate-spin"
                      />
                    ) : (
                      <Trash2 size={15} />
                    )}

                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL TAMBAH DAN UBAH */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal()
            }
          }}
        >
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">

            {/* HEADER MODAL */}
            <div className="flex items-center justify-between border-b border-[#EEEEEE] px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-[#111111]">
                  {editingBike
                    ? 'Ubah Sepeda'
                    : 'Tambah Sepeda'}
                </h2>

                <p className="mt-1 text-xs text-[#888888]">
                  Lengkapi informasi sepeda.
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

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-6"
            >

              {/* FOTO */}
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

              {/* NAMA */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#222222]">
                  Nama Sepeda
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
                  placeholder="Masukkan nama sepeda"
                  className="w-full rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm outline-none focus:border-[#111111]"
                />
              </div>

              {/* DESKRIPSI */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#222222]">
                  Deskripsi{' '}
                  <span className="font-normal text-[#999999]">
                    (Opsional)
                  </span>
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
                  placeholder="Deskripsi sepeda..."
                  className="w-full resize-none rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm outline-none focus:border-[#111111]"
                />
              </div>

              {/* INFORMASI HARGA */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#F8F8F8] p-4">
                <p className="text-sm font-semibold text-[#333333]">
                  Ketentuan Harga
                </p>

                <p className="mt-1 text-xs leading-5 text-[#888888]">
                  Tarif weekday dan weekend dikelola secara terpusat
                  melalui pengaturan harga sewa.
                </p>
              </div>

              {/* ERROR */}
              {formError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                  />

                  <p>{formError}</p>
                </div>
              )}

              {/* TOMBOL MODAL */}
              <div className="flex gap-3 border-t border-[#EEEEEE] pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm font-semibold text-[#555555] transition hover:bg-[#F5F5F5]"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#111111] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {saving
                    ? 'Menyimpan...'
                    : editingBike
                      ? 'Simpan Perubahan'
                      : 'Tambah Sepeda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default BikeManagement

