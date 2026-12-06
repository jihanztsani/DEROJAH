
import { useRef, useState } from 'react'
import {
  Plus,
  Search,
  Bike,
  Pencil,
  Trash2,
  X,
  Upload,
  ImagePlus,
  ChevronDown,
} from 'lucide-react'

const initialBikes = [
  {
    id: 1,
    name: 'Mountain Bike Alpha',
    image:
      'https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&w=900&q=85',
    status: 'Available',
  },
  {
    id: 2,
    name: 'City Bike Classic',
    image:
      'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=85',
    status: 'Rented',
  },
  {
    id: 3,
    name: 'Road Bike Pro',
    image:
      'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=900&q=85',
    status: 'Available',
  },
  {
    id: 4,
    name: 'Urban Bike Green',
    image:
      'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=900&q=85',
    status: 'Maintenance',
  },
  {
    id: 5,
    name: 'Mountain Bike Trail',
    image:
      'https://images.unsplash.com/photo-1544191696-15693072e0b6?auto=format&fit=crop&w=900&q=85',
    status: 'Available',
  },
  {
    id: 6,
    name: 'City Bike Comfort',
    image:
      'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=900&q=85',
    status: 'Unavailable',
  },
]

const statusStyles = {
  Available: 'bg-[#EAEAEA] text-[#222222] border-[#D8D8D8]',
  Rented: 'bg-[#DCDCDC] text-[#333333] border-[#CCCCCC]',
  Maintenance: 'bg-[#F5F5F5] text-[#666666] border-[#E0E0E0]',
  Unavailable: 'bg-white text-[#888888] border-[#E5E5E5]',
}

const emptyForm = {
  name: '',
  image: '',
  status: 'Available',
}

function BikeManagement() {
  const [bikes, setBikes] = useState(initialBikes)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingBike, setEditingBike] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [imagePreview, setImagePreview] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const fileInputRef = useRef(null)

  const filteredBikes = bikes.filter((bike) => {
    const matchesSearch = bike.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' || bike.status === filter

    return matchesSearch && matchesFilter
  })

  const openAddModal = () => {
    setEditingBike(null)
    setForm(emptyForm)
    setImagePreview('')
    setModalOpen(true)
  }

  const openEditModal = (bike) => {
    setEditingBike(bike)
    setForm({
      name: bike.name,
      image: bike.image,
      status: bike.status,
    })
    setImagePreview(bike.image)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingBike(null)
    setForm(emptyForm)
    setImagePreview('')
  }

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must not exceed 5 MB.')
      event.target.value = ''
      return
    }

    const previewUrl = URL.createObjectURL(file)

    setForm((prev) => ({
      ...prev,
      image: previewUrl,
    }))

    setImagePreview(previewUrl)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!form.name.trim()) return

    if (editingBike) {
      setBikes((prev) =>
        prev.map((bike) =>
          bike.id === editingBike.id
            ? {
                ...bike,
                name: form.name.trim(),
                image: form.image,
                status: form.status,
              }
            : bike,
        ),
      )
    } else {
      const newBike = {
        id: Date.now(),
        name: form.name.trim(),
        image: form.image,
        status: form.status,
      }

      setBikes((prev) => [newBike, ...prev])
    }

    closeModal()
  }

  const handleDelete = () => {
    if (!deleteTarget) return

    setBikes((prev) =>
      prev.filter((bike) => bike.id !== deleteTarget.id),
    )

    setDeleteTarget(null)
  }

  const statusCounts = {
    All: bikes.length,
    Available: bikes.filter((bike) => bike.status === 'Available').length,
    Rented: bikes.filter((bike) => bike.status === 'Rented').length,
    Maintenance: bikes.filter((bike) => bike.status === 'Maintenance').length,
    Unavailable: bikes.filter((bike) => bike.status === 'Unavailable').length,
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#777777]">
            INVENTORY
          </p>

          <h1 className="mt-2 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-[#111111]">
            Bike Management
          </h1>

          <p className="mt-2 text-sm text-[#777777]">
            Manage your bicycle collection and availability.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111111] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#333333]"
        >
          <Plus size={18} />
          Add New Bike
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Total Bikes', value: statusCounts.All },
          { label: 'Available', value: statusCounts.Available },
          { label: 'Rented', value: statusCounts.Rented },
          { label: 'Maintenance', value: statusCounts.Maintenance },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[#E5E5E5] bg-white p-5"
          >
            <p className="text-xs font-medium text-[#888888]">
              {item.label}
            </p>

            <p className="mt-2 font-['Space_Grotesk'] text-2xl font-bold text-[#111111]">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search and Filter */}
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
            placeholder="Search bicycle..."
            className="w-full rounded-xl border border-[#E5E5E5] bg-white py-3 pl-11 pr-4 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111]"
          />
        </div>

        <div className="relative w-full sm:w-52">
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="w-full appearance-none rounded-xl border border-[#E5E5E5] bg-white px-4 py-3 text-sm text-[#333333] outline-none transition focus:border-[#111111]"
          >
            <option value="All">All Status</option>
            <option value="Available">Available</option>
            <option value="Rented">Rented</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Unavailable">Unavailable</option>
          </select>

          <ChevronDown
            size={17}
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#888888]"
          />
        </div>
      </div>

      {/* Bike Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {filteredBikes.map((bike) => (
          <div
            key={bike.id}
            className="group overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5"
          >
            <div className="relative h-52 overflow-hidden bg-[#F0F0F0]">
              {bike.image ? (
                <img
                  src={bike.image}
                  alt={bike.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Bike size={48} className="text-[#AAAAAA]" />
                </div>
              )}

              <span
                className={`absolute left-4 top-4 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${statusStyles[bike.status]}`}
              >
                {bike.status}
              </span>
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-['Space_Grotesk'] text-base font-bold text-[#111111]">
                  {bike.name}
                </h3>

                <Bike
                  size={19}
                  className="shrink-0 text-[#999999]"
                />
              </div>

              <div className="mt-5 flex gap-2 border-t border-[#EEEEEE] pt-4">
                <button
                  type="button"
                  onClick={() => openEditModal(bike)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#E5E5E5] py-2.5 text-xs font-semibold text-[#333333] transition hover:border-[#111111] hover:bg-[#F5F5F5]"
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(bike)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#E5E5E5] px-4 py-2.5 text-xs font-semibold text-[#666666] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredBikes.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#D5D5D5] bg-white py-16 text-center">
          <Bike size={38} className="mx-auto text-[#AAAAAA]" />

          <h3 className="mt-4 font-semibold text-[#222222]">
            No bikes found
          </h3>

          <p className="mt-2 text-sm text-[#888888]">
            Try another search or add a new bicycle.
          </p>
        </div>
      )}

      {/* Add / Edit Modal */}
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
                <h2 className="font-['Space_Grotesk'] text-xl font-bold text-[#111111]">
                  {editingBike ? 'Edit Bike' : 'Add New Bike'}
                </h2>

                <p className="mt-1 text-xs text-[#888888]">
                  Enter your bicycle information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-[#888888] transition hover:bg-[#F0F0F0] hover:text-[#111111]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">

              {/* Image Upload */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#222222]">
                  Bike Image
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#CCCCCC] bg-[#F8F8F8] transition hover:border-[#111111]"
                >
                  {imagePreview ? (
                    <div className="relative h-48 w-full">
                      <img
                        src={imagePreview}
                        alt="Bike preview"
                        className="h-full w-full object-cover"
                      />

                      <span className="absolute bottom-3 right-3 flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#222222] shadow">
                        <Upload size={14} />
                        Change Image
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-10">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EAEAEA] text-[#222222]">
                        <ImagePlus size={23} />
                      </div>

                      <p className="mt-3 text-sm font-semibold text-[#222222]">
                        Upload bike image
                      </p>

                      <p className="mt-1 text-xs text-[#888888]">
                        PNG, JPG or WEBP (max. 5 MB)
                      </p>
                    </div>
                  )}
                </button>
              </div>

              {/* Bike Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#222222]">
                  Bike Name
                </label>

                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      name: event.target.value,
                    }))
                  }
                  placeholder="e.g. Mountain Bike Alpha"
                  className="w-full rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm text-[#111111] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#111111]"
                />
              </div>

              {/* Status */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#222222]">
                  Status
                </label>

                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      status: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#E5E5E5] bg-white px-4 py-3 text-sm text-[#222222] outline-none transition focus:border-[#111111]"
                >
                  <option value="Available">Available</option>
                  <option value="Rented">Rented</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>

              {/* Actions */}
              <div className="flex gap-3 border-t border-[#EEEEEE] pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm font-semibold text-[#555555] transition hover:bg-[#F5F5F5]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#111111] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#333333]"
                >
                  {editingBike ? 'Save Changes' : 'Add Bike'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EEEEEE] text-[#222222]">
              <Trash2 size={22} />
            </div>

            <h2 className="mt-4 font-['Space_Grotesk'] text-xl font-bold text-[#111111]">
              Delete Bike?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#777777]">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-[#222222]">
                {deleteTarget.name}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm font-semibold text-[#555555] transition hover:bg-[#F5F5F5]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-[#111111] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#333333]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BikeManagement
