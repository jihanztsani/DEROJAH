
import { Link } from 'react-router-dom'
import { ArrowUpRight, Search } from 'lucide-react'

import Navbar from '../../components/layout/Navbar'
import Catalog from '../../components/bikes/Catalog'
import HowItWorks from '../../components/common/HowItWorks'
import AboutSection from '../../components/common/AboutSection'
import Footer from '../../components/common/Footer'
import LocationSection from '../../components/common/LocationSection'

import katalog from '../../assets/katalog.png'
import logo from '../../assets/logo hitam.png'

function Home() {
  return (
    <main id="home" className="min-h-screen bg-white">

      {/* BAGIAN UTAMA */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#111111]">

        <Navbar />

        {/* GAMBAR LATAR */}
        <div className="absolute inset-0">
          <img
            src={katalog}
            alt="Koleksi Sepeda Derojah"
            className="h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 bg-black/35" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50" />
        </div>

        {/* KONTEN HERO */}
        <div className="relative z-10 flex w-full flex-col items-center justify-center px-6 pb-10 pt-32 text-center">

          <img
            src={logo}
            alt="DEROJAH"
            className="w-[340px] object-contain sm:w-[480px] md:w-[620px] lg:w-[760px] xl:w-[900px]"
          />

          <p className="mt-5 text-sm font-semibold tracking-[0.45em] text-white sm:text-base md:mt-7 md:text-lg md:tracking-[0.65em]">
            RENT <span className="mx-2 text-white/60">-</span>
            RIDE <span className="mx-2 text-white/60">-</span>
            REPAIR
          </p>

          {/* PETUNJUK GULIR */}
          <a
            href="#catalog"
            className="mt-20 flex flex-col items-center gap-3 text-[10px] font-semibold tracking-[0.3em] text-white/80 transition hover:text-white"
          >
            JELAJAHI DEROJAH
            <div className="h-10 w-px bg-white/70" />
          </a>
        </div>
      </section>

      {/* KATALOG SEPEDA DARI SUPABASE */}
      <Catalog />

      {/* LACAK PESANAN */}
      <section className="bg-[#111111] px-6 py-16 md:px-10 md:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">

          <div className="max-w-xl">
            <p className="mb-3 text-xs font-bold tracking-[0.3em] text-[#999999]">
              DEROJAH BOOKING SERVICE
            </p>

            <h2 className="text-3xl font-bold leading-tight tracking-tight text-white md:text-5xl">
              SUDAH PUNYA
              <br />
              PESANAN?
            </h2>

            <p className="mt-4 max-w-md text-sm leading-7 text-[#AAAAAA]">
              Periksa detail dan status pemesanan sepeda kamu.
              Tunjukkan informasi pesanan kepada pegawai DEROJAH
              saat datang ke toko.
            </p>
          </div>

          <Link
            to="/track-booking"
            className="group inline-flex shrink-0 items-center gap-4 bg-white px-7 py-5 text-sm font-bold tracking-wider text-[#111111] transition hover:bg-[#E5E5E5]"
          >
            <Search size={18} />
            LACAK PESANAN
            <ArrowUpRight
              size={19}
              className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </Link>

        </div>
      </section>

      {/* CARA PENYEWAAN */}
      <HowItWorks />

      {/* TENTANG DEROJAH */}
      <AboutSection />

      {/* LOKASI */}
      <LocationSection />

      {/* FOOTER */}
      <Footer />

    </main>
  )
}

export default Home
