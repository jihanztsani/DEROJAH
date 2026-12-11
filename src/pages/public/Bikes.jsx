
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Bike,
  RefreshCw,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'

const formatRupiah = (amount) =>
  `Rp${Number(amount || 0).toLocaleString('id-ID')}`

function Bikes() {
  const [bikes, setBikes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchBikes = useCallback(async () => {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('bikes')
      .select(
        'id, name, slug, description, price_per_hour, image_url',
      )
      .eq('is_active', true)
      .order('sort_order', { ascending: true })

    if (error) {
      console.error('Gagal mengambil katalog sepeda:', error)
      setError('Katalog sepeda gagal dimuat. Silakan coba kembali.')
      setBikes([])
    } else {
      setBikes(data || [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    fetchBikes()
  }, [fetchBikes])

  return (
    <main className="min-h-screen bg-[#F5F5F5]">
      {/* HEADER */}
      <header className="bg-[#111111] px-6 py-6 text-white lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#111111]">
              <Bike size={22} />
            </div>

            <span className="text-2xl font-bold">
              DEROJAH<span className="text-[#999999]">.</span>
            </span>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium text-white/70 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Kembali ke Beranda
          </Link>
        </div>
      </header>

      {/* KATALOG */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <p className="text-xs font-bold tracking-[0.3em] text-[#777777]">
          TEMUKAN SEPEDA FAVORITMU
        </p>

        <h1 className="mt-5 text-5xl font-bold leading-tight tracking-tight text-[#111111] sm:text-6xl md:text-7xl">
          PILIHAN <span className="text-[#999999]">SEPEDA.</span>
        </h1>

        <p className="mt-6 max-w-xl text-base leading-8 text-[#777777]">
          Jelajahi koleksi sepeda Derojah dan temukan sepeda
          yang paling cocok untuk menemani perjalananmu.
        </p>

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
          <div className="mt-16 rounded-xl border border-red-200 bg-white px-6 py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={fetchBikes}
              className="mt-5 rounded-full bg-[#111111] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#333333]"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* DATA KOSONG */}
        {!loading && !error && bikes.length === 0 && (
          <div className="mt-16 rounded-xl border border-dashed border-[#CCCCCC] bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0F0F0] text-[#333333]">
              <Bike size={32} />
            </div>

            <h2 className="mt-5 text-2xl font-bold text-[#111111]">
              Belum Ada Sepeda
            </h2>

            <p className="mt-3 text-sm text-[#888888]">
              Saat ini belum ada sepeda yang tersedia di katalog.
            </p>
          </div>
        )}

        {/* KARTU KATALOG */}
        {!loading && !error && bikes.length > 0 && (
          <>
            <div className="mt-12 flex items-center justify-between border-b border-[#DDDDDD] pb-4">
              <p className="text-sm font-semibold text-[#333333]">
                Koleksi Sepeda
              </p>

              <p className="text-xs text-[#888888]">
                {bikes.length} jenis sepeda
              </p>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {bikes.map((bike) => (
                <article
                  key={bike.id}
                  className="group overflow-hidden rounded-xl border border-[#E3E3E3] bg-white transition hover:border-[#AAAAAA]"
                >
                  <Link
                    to={`/bikes/${bike.slug}`}
                    className="block"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#EAEAEA]">
                      {bike.image_url ? (
                        <img
                          src={bike.image_url}
                          alt={bike.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#999999]">
                          <Bike size={48} strokeWidth={1.2} />
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <h2 className="text-xl font-bold text-[#111111]">
                        {bike.name}
                      </h2>

                      <p className="mt-2 min-h-12 text-sm leading-6 text-[#777777]">
                        {bike.description || 'Informasi sepeda belum ditambahkan.'}
                      </p>

                      <div className="mt-5 flex items-end justify-between gap-3 border-t border-[#EEEEEE] pt-5">
                        <div>
                          <p className="text-xs text-[#888888]">
                            Harga sewa
                          </p>

                          <p className="mt-1 text-lg font-bold text-[#111111]">
                            {formatRupiah(bike.price_per_hour)}
                            <span className="ml-1 text-xs font-normal text-[#888888]">
                              / jam
                            </span>
                          </p>
                        </div>

                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111111] text-white transition group-hover:bg-[#444444]">
                          <ArrowUpRight size={19} />
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  )
}

export default Bikes
