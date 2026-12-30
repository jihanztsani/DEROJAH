
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Bike,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'

function Catalog() {
  const [bikes, setBikes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchCatalog = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { data, error } = await supabase
        .from('bikes')
        .select(`
          id,
          name,
          slug,
          description,
          image_url
        `)
        .eq('is_active', true)
        .order('name', { ascending: true })

      if (error) throw error

      setBikes(data || [])
    } catch (err) {
      console.error('Gagal memuat katalog DEROJAH:', err)

      setError(
        err.message || 'Katalog sepeda gagal dimuat. Silakan coba kembali.',
      )

      setBikes([])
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
      className="bg-[#F5F5F5] px-3 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">

        {/* HEADER KATALOG */}
        <div className="mb-7 flex flex-col justify-between gap-3 sm:mb-10 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[9px] font-bold tracking-[0.25em] text-[#888888] sm:text-xs">
              TEMUKAN SEPEDA YANG TEPAT
            </p>

            <h2 className="text-2xl font-bold leading-tight tracking-tight text-[#111111] sm:text-4xl lg:text-5xl">
              OUR BIKE <span className="text-[#999999]">CATALOG.</span>
            </h2>
          </div>

          <p className="max-w-xs text-[11px] leading-5 text-[#777777] sm:text-sm sm:leading-6">
            Temukan sepeda yang sesuai untuk menemani perjalananmu bersama
            DEROJAH.
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex min-h-48 flex-col items-center justify-center">
            <RefreshCw
              size={24}
              className="animate-spin text-[#555555]"
            />

            <p className="mt-3 text-xs text-[#777777]">
              Memuat katalog sepeda...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="border border-red-200 bg-white px-4 py-10 text-center sm:px-6">
            <AlertCircle
              size={28}
              className="mx-auto text-red-500"
            />

            <p className="mt-3 text-sm text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchCatalog}
              className="mt-4 inline-flex items-center gap-2 bg-[#111111] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#333333]"
            >
              <RefreshCw size={14} />
              Coba Lagi
            </button>
          </div>
        )}

        {/* KATALOG KOSONG */}
        {!loading && !error && bikes.length === 0 && (
          <div className="border border-dashed border-[#CCCCCC] bg-white px-4 py-14 text-center">
            <Bike
              size={34}
              className="mx-auto text-[#999999]"
              strokeWidth={1.3}
            />

            <h3 className="mt-4 text-base font-bold text-[#111111]">
              Belum Ada Sepeda
            </h3>

            <p className="mt-2 text-xs text-[#888888]">
              Belum ada sepeda aktif yang tersedia di katalog.
            </p>
          </div>
        )}

        {/* DATA KATALOG */}
        {!loading && !error && bikes.length > 0 && (
          <>
            <div className="mb-4 flex items-center justify-between border-b border-[#DDDDDD] pb-3 sm:mb-5">
              <p className="text-[10px] font-semibold text-[#333333] sm:text-xs">
                Koleksi Sepeda DEROJAH
              </p>

              <p className="text-[9px] text-[#888888] sm:text-[11px]">
                {bikes.length} sepeda
              </p>
            </div>

            {/* GRID SEPEDA - SELALU 3 KOLOM */}
            <div
              className="grid w-full gap-x-2 gap-y-5 sm:gap-x-5 sm:gap-y-8"
              style={{
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              }}
            >
              {bikes.map((bike) => (
                <Link
                  key={bike.id}
                  to={`/bikes/${encodeURIComponent(bike.slug)}`}
                  aria-label={`Pilih sepeda ${bike.name}`}
                  className="group block min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                >
                  <article className="h-full min-w-0">

                    {/* GAMBAR SEPEDA */}
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#EAEAEA] sm:aspect-[16/10]">
                      <div className="absolute inset-0 flex items-center justify-center text-[#AAAAAA]">
                        <Bike size={28} strokeWidth={1.1} />
                      </div>

                      {bike.image_url && (
                        <img
                          src={bike.image_url}
                          alt={bike.name}
                          loading="lazy"
                          className="relative z-[1] h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                          onError={(event) => {
                            event.currentTarget.style.display = 'none'
                          }}
                        />
                      )}

                      {/* LABEL */}
                      <span className="absolute left-1 top-1 z-[2] border border-white/30 bg-black/70 px-1 py-1 text-[5px] font-semibold tracking-wider text-white backdrop-blur-sm sm:left-3 sm:top-3 sm:px-2.5 sm:text-[9px]">
                        DEROJAH
                      </span>

                      {/* TOMBOL DETAIL */}
                      <span className="absolute bottom-1 right-1 z-[2] flex h-5 w-5 items-center justify-center bg-white text-[#111111] transition group-hover:bg-[#111111] group-hover:text-white sm:bottom-3 sm:right-3 sm:h-8 sm:w-8">
                        <ArrowUpRight
                          size={11}
                          className="sm:h-4 sm:w-4"
                        />
                      </span>
                    </div>

                    {/* INFORMASI SEPEDA */}
                    <div className="min-w-0 pt-2 sm:pt-3">

                      <h3 className="truncate text-[10px] font-bold text-[#111111] transition group-hover:text-[#666666] sm:text-base lg:text-lg">
                        {bike.name}
                      </h3>

                      <p className="mt-1 line-clamp-2 min-h-7 text-[8px] leading-[1.5] text-[#888888] sm:min-h-9 sm:text-xs">
                        {bike.description ||
                          'Informasi sepeda belum ditambahkan.'}
                      </p>

                      {/* PILIH SEPEDA */}
                      <div className="mt-2 flex min-w-0 items-center justify-between gap-1 border-t border-[#DDDDDD] pt-2 sm:mt-3 sm:pt-3">
                        <span className="hidden truncate text-[9px] font-medium text-[#999999] sm:block">
                          DEROJAH BICYCLE COLLECTION
                        </span>

                        <span className="flex shrink-0 items-center gap-0.5 text-[8px] font-bold text-[#333333] transition group-hover:text-[#888888] sm:ml-auto sm:gap-1 sm:text-[10px]">
                          Pilih
                          <ArrowUpRight
                            size={11}
                            className="sm:h-3.5 sm:w-3.5"
                          />
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </>
        )}

      </div>
    </section>
  )
}

export default Catalog
