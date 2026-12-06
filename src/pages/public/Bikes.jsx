
import { ArrowLeft, Bike } from 'lucide-react'

function Bikes() {
  return (
    <main className="min-h-screen bg-[#F5F5F5]">

      {/* HEADER */}
      <header className="bg-[#111111] px-6 py-6 text-white lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <a href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#111111]">
              <Bike size={22} />
            </div>

            <span className="font-['Space_Grotesk'] text-2xl font-bold">
              DEROJAH<span className="text-[#999999]">.</span>
            </span>
          </a>

          <a
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-white/70 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Home
          </a>

        </div>
      </header>

      {/* PAGE HEADING */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

        <p className="text-xs font-bold tracking-[0.3em] text-[#777777]">
          FIND YOUR PERFECT RIDE
        </p>

        <h1 className="mt-5 font-['Space_Grotesk'] text-5xl font-bold leading-tight tracking-tight text-[#111111] sm:text-6xl md:text-7xl">
          OUR <span className="text-[#999999]">BIKES.</span>
        </h1>

        <p className="mt-6 max-w-xl text-base leading-8 text-[#777777]">
          Explore our bicycle collection and find the perfect ride
          for your next journey.
        </p>

        {/* CATALOG PLACEHOLDER */}
        <div className="mt-16 rounded-2xl border border-dashed border-[#CCCCCC] bg-white px-6 py-20 text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0F0F0] text-[#333333]">
            <Bike size={32} />
          </div>

          <h2 className="mt-5 font-['Space_Grotesk'] text-2xl font-bold text-[#111111]">
            Bicycle Collection
          </h2>

          <p className="mt-3 text-sm text-[#888888]">
            Our bicycle catalog will be displayed here.
          </p>

        </div>

      </section>

    </main>
  )
}

export default Bikes
