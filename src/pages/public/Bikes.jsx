
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Bike,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'

const formatRupiah = (amount) =>
  `Rp${Number(amount || 0).toLocaleString('id-ID')}`

function Catalog() {
  const [bikes, setBikes] = useState([])
  const [startingRate, setStartingRate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchCatalog = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [bikeResult, rateResult] = await Promise.all([
        supabase
          .from('bikes')
          .select(`
            id,
            name,
            slug,
            description,
            image_url
          `)
          .eq('is_active', true)
          .order('name', { ascending: true }),

        supabase
          .from('rental_rates')
          .select(`
            duration_hours,
            duration_label,
            weekday_price,
            weekend_price
          `)
          .eq('is_active', true)
          .order('duration_hours', { ascending: true }),
      ])

      if (bikeResult.error) throw bikeResult.error
      if (rateResult.error) throw rateResult.error

      setBikes(bikeResult.data || [])
      setStartingRate(rateResult.data?.[0] || null)
    } catch (err) {
      console.error('Gagal memuat katalog DEROJAH:', err)

      setError(
        err.message || 'Katalog sepeda gagal dimuat. Silakan coba kembali.',
      )

      setBikes([])
      setStartingRate(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCatalog()
  }, [fetchCatalog])

  return (
    <section
      id="catalog"
      className="bg-[#F5F5F5] px-6 py-24 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">

        {/* JUDUL KATALOG */}
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-4 text-xs font-bold tracking-[0.3em] text-[#777777]">
              TEMUKAN SEPEDA YANG TEPAT
            </p>

            <h2 className="text-4xl font-bold leading-[1.05] tracking-tight text-[#111111] sm:text-5xl md:text-6xl">
              OUR BIKE
              <br />
              <span className="text-[#999999]">
                CATALOG.
              </span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-[#777777]">
            Mulai dari bersepeda santai di perkotaan hingga
            menjelajahi berbagai perjalanan, temukan sepeda
            yang sesuai bersama DEROJAH.
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center">
            <RefreshCw
              size={28}
              className="animate-spin text-[#555555]"
            />

            <p className="mt-4 text-sm text-[#777777]">
              Memuat katalog sepeda...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-white px-6 py-12 text-center">
            <AlertCircle
              size={32}
              className="mx-auto text-red-500"
            />

            <p className="mt-4 text-sm text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchCatalog}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#111111] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#333333]"
            >
              <RefreshCw size={15} />
              Coba Lagi
            </button>
          </div>
        )}

        {/* KATALOG KOSONG */}
        {!loading && !error && bikes.length === 0 && (
          <div className="rounded-xl border border-dashed border-[#CCCCCC] bg-white px-6 py-20 text-center">
            <Bike
              size={42}
              className="mx-auto text-[#999999]"
            />

            <h3 className="mt-5 text-xl font-bold text-[#111111]">
              Belum Ada Sepeda
            </h3>

            <p className="mt-3 text-sm text-[#888888]">
              Belum ada sepeda aktif yang tersedia di katalog.
            </p>
          </div>
        )}

        {/* DATA KATALOG DARI SUPABASE */}
        {!loading && !error && bikes.length > 0 && (
          <>
            <div className="mb-8 flex items-center justify-between border-b border-[#DDDDDD] pb-4">
              <p className="text-sm font-semibold text-[#333333]">
                Koleksi Sepeda DEROJAH
              </p>

              <p className="text-xs text-[#888888]">
                {bikes.length} sepeda
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {bikes.map((bike) => (
                <article
                  key={bike.id}
                  className="group overflow-hidden rounded-xl border border-[#E5E5E5] bg-white transition duration-300 hover:border-[#BBBBBB] hover:shadow-[0_12px_35px_rgba(0,0,0,0.06)]"
                >
                  {/* GAMBAR SEPEDA */}
                  <div className="relative h-64 overflow-hidden bg-[#EAEAEA]">
                    {bike.image_url ? (
                      <img
                        src={bike.image_url}
                        alt={bike.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        onError={(event) => {
                          event.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#999999]">
                        <Bike size={52} strokeWidth={1.2} />
                      </div>
                    )}

                    {/* LABEL */}
                    <span className="absolute left-5 top-5 rounded-full border border-white/30 bg-black/80 px-4 py-2 text-[10px] font-bold tracking-widest text-white backdrop-blur-sm">
                      DEROJAH COLLECTION
                    </span>

                    {/* TOMBOL DETAIL */}
                    <Link
                      to={`/bikes/${encodeURIComponent(bike.slug)}`}
                      aria-label={`Lihat detail ${bike.name}`}
                      className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#111111] transition duration-300 hover:bg-[#111111] hover:text-white"
                    >
                      <ArrowUpRight size={20} />
                    </Link>
                  </div>

                  {/* INFORMASI SEPEDA */}
                  <div className="p-6">

                    <p className="mb-2 text-[10px] font-bold tracking-[0.2em] text-[#888888]">
                      SEPEDA DEROJAH
                    </p>

                    <h3 className="text-2xl font-bold text-[#111111]">
                      {bike.name}
                    </h3>

                    <p className="mt-3 min-h-12 text-sm leading-6 text-[#777777]">
                      {bike.description ||
                        'Informasi sepeda belum ditambahkan.'}
                    </p>

                    {/* TARIF */}
                    <div className="mt-6 flex items-end justify-between gap-3 border-t border-[#EEEEEE] pt-5">
                      <div>
                        <p className="text-xs text-[#999999]">
                          Mulai dari · {startingRate?.duration_label || 'Tarif'}
                        </p>

                        {startingRate ? (
                          <>
                            <p className="mt-1 text-xl font-bold text-[#111111]">
                              {formatRupiah(startingRate.weekday_price)}

                              <span className="ml-1 text-xs font-normal text-[#888888]">
                                / {startingRate.duration_hours === 1
                                  ? 'jam'
                                  : `${startingRate.duration_hours} jam`}
                              </span>
                            </p>

                            <p className="mt-1 text-[10px] text-[#999999]">
                              Weekend: {formatRupiah(startingRate.weekend_price)}
                            </p>
                          </>
                        ) : (
                          <p className="mt-1 text-sm text-[#999999]">
                            Tarif belum tersedia
                          </p>
                        )}
                      </div>

                      <span className="flex shrink-0 items-center gap-2 text-xs font-bold tracking-wider text-[#555555]">
                        <Bike size={16} strokeWidth={1.8} />
                        DEROJAH
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

      </div>
    </section>
  )
}

export default Catalog
