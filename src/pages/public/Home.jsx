
import { Link } from 'react-router-dom'
import { ArrowUpRight, Search, ChevronDown } from 'lucide-react'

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
    <main id="home" className="min-h-screen overflow-hidden bg-white">

      {/* HERO SECTION */}
      <section className="relative flex min-h-[78svh] items-center justify-center overflow-hidden bg-[#111111] sm:min-h-[85svh] lg:min-h-screen">

        <Navbar />

        {/* BACKGROUND IMAGE */}
        <div className="absolute inset-0">
          <img
            src={katalog}
            alt="Koleksi Sepeda Derojah"
            className="h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 bg-black/45" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/65" />
        </div>

        {/* HERO CONTENT */}
        <div className="relative z-10 flex w-full flex-col items-center px-5 pb-16 pt-28 text-center sm:px-8 sm:pb-20 sm:pt-32">

          <img
            src={logo}
            alt="DEROJAH"
            className="w-[230px] object-contain sm:w-[340px] md:w-[460px] lg:w-[580px] xl:w-[680px]"
          />

          <p className="mt-4 text-[10px] font-semibold tracking-[0.28em] text-white sm:mt-6 sm:text-sm sm:tracking-[0.5em] md:text-base">
            RENT
            <span className="mx-2 text-white/50">—</span>
            RIDE
            <span className="mx-2 text-white/50">—</span>
            REPAIR
          </p>

          {/* SCROLL INDICATOR */}
          <a
            href="#catalog"
            className="mt-16 flex flex-col items-center gap-2 text-[9px] font-semibold tracking-[0.25em] text-white/75 transition hover:text-white sm:mt-24 sm:text-[10px]"
          >
            JELAJAHI DEROJAH

            <ChevronDown
              size={17}
              strokeWidth={1.5}
              className="animate-bounce"
            />
          </a>
        </div>
      </section>

      {/* KATALOG SEPEDA */}
      <Catalog />

      {/* TRACK BOOKING */}
      <section className="bg-[#111111] px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-7 md:flex-row md:items-center md:gap-10">

          <div className="max-w-xl">
            <p className="mb-3 text-[10px] font-bold tracking-[0.25em] text-[#999999] sm:text-xs sm:tracking-[0.3em]">
              DEROJAH BOOKING SERVICE
            </p>

            <h2 className="text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-4xl md:text-5xl">
              SUDAH PUNYA
              <br />
              PESANAN?
            </h2>

            <p className="mt-4 max-w-md text-xs leading-6 text-[#AAAAAA] sm:text-sm sm:leading-7">
              Periksa detail dan status pemesanan sepeda kamu.
              Tunjukkan informasi pesanan kepada pegawai DEROJAH
              saat datang ke toko.
            </p>
          </div>

          <Link
            to="/track-booking"
            className="group inline-flex w-full items-center justify-center gap-3 bg-white px-5 py-4 text-xs font-bold tracking-wider text-[#111111] transition hover:bg-[#E5E5E5] sm:w-fit sm:px-7 sm:py-5 sm:text-sm"
          >
            <Search size={17} />

            LACAK PESANAN

            <ArrowUpRight
              size={18}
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
