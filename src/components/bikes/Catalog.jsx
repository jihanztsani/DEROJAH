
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
      className="bg-[#F5F5F5] px-4 py-14 sm:px-6 sm:py-16 lg:px-10 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">

        {/* HEADER KATALOG */}
        <div className="mb-8 flex flex-col justify-between gap-3 sm:mb-10 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[10px] font-bold tracking-[0.25em] text-[#888888] sm:text-xs">
              TEMUKAN SEPEDA YANG TEPAT
            </p>

            <h2 className="text-3xl font-bold leading-tight tracking-tight text-[#111111] sm:text-4xl lg:text-5xl">
              OUR BIKE <span className="text-[#999999]">CATALOG.</span>
            </h2>
          </div>

          <p className="max-w-xs text-xs leading-6 text-[#777777] sm:text-sm">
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
            <div className="mb-5 flex items-center justify-between border-b border-[#DDDDDD] pb-3">
              <p className="text-xs font-semibold text-[#333333]">
                Koleksi Sepeda DEROJAH
              </p>

              <p className="text-[11px] text-[#888888]">
                {bikes.length} sepeda
              </p>
            </div>

            {/* GRID SEPEDA */}
            <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 sm:gap-y-8 lg:grid-cols-3">
              {bikes.map((bike) => (
                <Link
                  key={bike.id}
                  to={`/bikes/${encodeURIComponent(bike.slug)}`}
                  aria-label={`Pilih sepeda ${bike.name}`}
                  className="group block min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-4"
                >
                  <article className="h-full">

                    {/* GAMBAR SEPEDA */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#EAEAEA]">
                      <div className="absolute inset-0 flex items-center justify-center text-[#AAAAAA]">
                        <Bike size={38} strokeWidth={1.1} />
                      </div>

                      {bike.image_url && (
                        <img
                          src={bike.image_url}
                          alt={bike.name}
                          loading="lazy"
                          className="relative z-[1] h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          onError={(event) => {
                            event.currentTarget.style.display = 'none'
                          }}
                        />
                      )}

                      <span className="absolute left-3 top-3 z-[2] border border-white/30 bg-black/70 px-2.5 py-1.5 text-[9px] font-semibold tracking-wider text-white backdrop-blur-sm">
                        DEROJAH
                      </span>

                      <span className="absolute bottom-3 right-3 z-[2] flex h-8 w-8 items-center justify-center bg-white text-[#111111] transition group-hover:bg-[#111111] group-hover:text-white">
                        <ArrowUpRight size={17} />
                      </span>
                    </div>

                    {/* INFORMASI SEPEDA */}
                    <div className="pt-3">
                      <h3 className="truncate text-base font-bold text-[#111111] transition group-hover:text-[#666666] sm:text-lg">
                        {bike.name}
                      </h3>

                      <p className="mt-1 line-clamp-2 min-h-9 text-[11px] leading-[1.6] text-[#888888] sm:text-xs">
                        {bike.description ||
                          'Informasi sepeda belum ditambahkan.'}
                      </p>

                      {/* PILIH SEPEDA */}
                      <div className="mt-3 flex items-center justify-between border-t border-[#DDDDDD] pt-3">
                        <span className="text-[10px] font-medium text-[#999999]">
                          DEROJAH BICYCLE COLLECTION
                        </span>

                        <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#333333] transition group-hover:text-[#888888]">
                          Pilih Sepeda
                          <ArrowUpRight size={14} />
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
