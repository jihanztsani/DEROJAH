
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
      className="bg-[#F5F5F5] px-3 py-14 sm:px-6 sm:py-20 lg:px-10 lg:py-24"
    >
      <div className="mx-auto max-w-7xl">

        {/* JUDUL KATALOG */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-12 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#777777] sm:mb-4 sm:text-xs sm:tracking-[0.3em]">
              TEMUKAN SEPEDA YANG TEPAT
            </p>

            <h2 className="text-3xl font-bold leading-[1.05] tracking-tight text-[#111111] sm:text-5xl md:text-6xl">
              OUR BIKE
              <br />
              <span className="text-[#999999]">
                CATALOG.
              </span>
            </h2>
          </div>

          <p className="max-w-sm text-xs leading-6 text-[#777777] sm:text-sm sm:leading-7">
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
          <div className="rounded-xl border border-red-200 bg-white px-5 py-10 text-center">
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
          <div className="rounded-xl border border-dashed border-[#CCCCCC] bg-white px-6 py-16 text-center">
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
            <div className="mb-5 flex items-center justify-between border-b border-[#DDDDDD] pb-3 sm:mb-8 sm:pb-4">
              <p className="text-xs font-semibold text-[#333333] sm:text-sm">
                Koleksi Sepeda DEROJAH
              </p>

              <p className="text-[10px] text-[#888888] sm:text-xs">
                {bikes.length} sepeda
              </p>
            </div>

            {/* GRID: SELALU 3 KOLOM */}
            <div
              className="grid w-full gap-2 sm:gap-4 lg:gap-6"
              style={{
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              }}
            >
              {bikes.map((bike) => (
                <article
                  key={bike.id}
                  className="group min-w-0 overflow-hidden rounded-lg border border-[#E5E5E5] bg-white transition duration-300 hover:border-[#BBBBBB] hover:shadow-[0_12px_35px_rgba(0,0,0,0.06)] sm:rounded-xl"
                >
                  {/* GAMBAR SEPEDA */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#EAEAEA] sm:aspect-[4/3]">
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
                        <Bike
                          size={28}
                          strokeWidth={1.2}
                          className="sm:h-12 sm:w-12"
                        />
                      </div>
                    )}

                    {/* LABEL */}
                    <span className="absolute left-1.5 top-1.5 rounded-sm bg-black/80 px-1.5 py-1 text-[6px] font-bold tracking-wider text-white sm:left-3 sm:top-3 sm:px-3 sm:py-1.5 sm:text-[9px]">
                      DEROJAH
                    </span>

                    {/* TOMBOL DETAIL */}
                    <Link
                      to={`/bikes/${encodeURIComponent(bike.slug)}`}
                      aria-label={`Lihat detail ${bike.name}`}
                      className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center bg-white text-[#111111] transition duration-300 hover:bg-[#111111] hover:text-white sm:bottom-4 sm:right-4 sm:h-10 sm:w-10"
                    >
                      <ArrowUpRight
                        size={13}
                        className="sm:h-5 sm:w-5"
                      />
                    </Link>
                  </div>

                  {/* INFORMASI SEPEDA */}
                  <div className="min-w-0 p-1.5 sm:p-4 lg:p-6">

                    <h3 className="break-words text-[10px] font-bold leading-tight text-[#111111] sm:text-lg lg:text-2xl">
                      {bike.name}
                    </h3>

                    <p className="mt-1 hidden min-h-12 text-xs leading-5 text-[#777777] sm:block">
                      {bike.description ||
                        'Informasi sepeda belum ditambahkan.'}
                    </p>

                    {/* TARIF */}
                    <div className="mt-2 border-t border-[#EEEEEE] pt-2 sm:mt-4 sm:flex sm:items-end sm:justify-between sm:gap-2 sm:pt-4">
                      <div className="min-w-0">
                        <p className="text-[7px] leading-tight text-[#999999] sm:text-xs">
                          Mulai dari
                        </p>

                        {startingRate ? (
                          <>
                            <p className="mt-1 break-all text-[9px] font-bold leading-tight text-[#111111] sm:text-base lg:text-xl">
                              {formatRupiah(startingRate.weekday_price)}
                            </p>

                            <p className="mt-1 text-[7px] text-[#999999] sm:text-[10px]">
                              / {startingRate.duration_hours === 1
                                ? 'jam'
                                : `${startingRate.duration_hours} jam`}
                            </p>

                            <p className="mt-1 hidden text-[10px] text-[#999999] sm:block">
                              Weekend: {formatRupiah(startingRate.weekend_price)}
                            </p>
                          </>
                        ) : (
                          <p className="mt-1 text-[8px] text-[#999999] sm:text-sm">
                            Tarif belum tersedia
                          </p>
                        )}
                      </div>

                      <span className="mt-2 hidden shrink-0 items-center gap-1 text-[10px] font-bold tracking-wider text-[#555555] sm:flex">
                        <Bike size={14} strokeWidth={1.8} />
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
