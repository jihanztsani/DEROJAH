
import { ArrowLeft, Bike } from 'lucide-react'

function Bikes() {
  return (
    <main className="min-h-screen bg-[#F3F2EA]">

      {/* Header */}
      <header className="bg-[#17251D] px-6 py-6 text-white lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <a href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C6F36B] text-[#17251D]">
              <Bike size={22} />
            </div>

            <span className="font-['Space_Grotesk'] text-2xl font-bold">
              DEROJAH<span className="text-[#C6F36B]">.</span>
            </span>
          </a>

          <a
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-white/70 transition hover:text-[#C6F36B]"
          >
            <ArrowLeft size={17} />
            Back to Home
          </a>

        </div>
      </header>

      {/* Page Heading */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

        <p className="text-xs font-bold tracking-[0.3em] text-[#52704C]">
          FIND YOUR PERFECT RIDE
        </p>

        <h1 className="mt-5 font-['Space_Grotesk'] text-5xl font-bold leading-tight text-[#17251D] sm:text-6xl md:text-7xl">
          OUR <span className="text-[#8A9488]">BIKES.</span>
        </h1>

        <p className="mt-6 max-w-xl text-base leading-8 text-[#666D65]">
          Explore our bicycle collection and find the perfect ride
          for your next journey.
        </p>

        {/* Catalog placeholder */}
        <div className="mt-16 rounded-2xl border border-dashed border-[#BBC4B5] px-6 py-20 text-center">
          <Bike size={42} className="mx-auto text-[#52704C]" />

          <h2 className="mt-5 font-['Space_Grotesk'] text-2xl font-bold text-[#17251D]">
            Bicycle Collection
          </h2>

          <p className="mt-3 text-sm text-[#777F75]">
            Our bicycle catalog will be displayed here.
          </p>
        </div>

      </section>

    </main>
  )
}

export default Bikes
