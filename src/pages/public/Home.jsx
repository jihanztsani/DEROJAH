
import Navbar from '../../components/layout/Navbar'
import BikeSection from '../../components/bikes/BikeSection'
import HowItWorks from '../../components/common/HowItWorks'
import AboutSection from '../../components/common/AboutSection'
import Footer from '../../components/common/Footer'
import LocationSection from '../../components/common/LocationSection'

import katalog from '../../assets/katalog.png'
import logo from '../../assets/logo hitam.png'

function Home() {
  return (
    <main id="home" className="min-h-screen bg-white">

      {/* HERO SECTION */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#111111]">

        {/* Navbar */}
        <Navbar />

        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src={katalog}
            alt="DEROJAH Bicycle Collection"
            className="h-full w-full object-cover object-center"
          />

          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-black/35" />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 flex w-full flex-col items-center justify-center px-6 pb-10 pt-32 text-center">

          {/* Brand Logo */}
          <img
            src={logo}
            alt="DEROJAH"
            className="w-[340px] object-contain sm:w-[480px] md:w-[620px] lg:w-[760px] xl:w-[900px]"
          />

          {/* Brand Tagline */}
          <p className="mt-5 text-sm font-semibold tracking-[0.45em] text-white sm:text-base md:mt-7 md:text-lg md:tracking-[0.65em]">
            RENT <span className="mx-2 text-white/60">-</span>
            RIDE <span className="mx-2 text-white/60">-</span>
            REPAIR
          </p>

          {/* Bottom Scroll Indicator */}
          <a
            href="#bikes"
            className="mt-20 flex flex-col items-center gap-3 text-[10px] font-semibold tracking-[0.3em] text-white/80 transition hover:text-white"
          >
            EXPLORE DEROJAH

            <div className="h-10 w-px bg-white/70" />
          </a>

        </div>
      </section>

      {/* BIKE CATALOG SECTION */}
      <BikeSection />

      {/* HOW IT WORKS SECTION */}
      <HowItWorks />

      {/* ABOUT DEROJAH SECTION */}
      <AboutSection />

      {/* LOCATION SECTION */}
      <LocationSection />

      {/* FOOTER */}
      <Footer />

    </main>
  )
}

export default Home
