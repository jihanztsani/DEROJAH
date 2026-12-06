
import {
  Search,
  CalendarCheck,
  Bike,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react'

const steps = [
  {
    number: '01',
    title: 'Choose Your Bike',
    description:
      'Explore our bicycle collection and choose the perfect ride for your adventure.',
    icon: Search,
  },
  {
    number: '02',
    title: 'Book Your Ride',
    description:
      'Select your rental date, duration, and complete your booking directly through our website.',
    icon: CalendarCheck,
  },
  {
    number: '03',
    title: 'Pick Up & Ride',
    description:
      'Visit our location, pick up your bicycle, and enjoy your journey with Derojah.',
    icon: Bike,
  },
]

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-[#111111] px-6 py-24 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">

        {/* Heading */}
        <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-4 text-xs font-bold tracking-[0.3em] text-white/50">
              SIMPLE & CONVENIENT
            </p>

            <h2 className="font-['Space_Grotesk'] text-4xl font-bold leading-tight text-white sm:text-5xl md:text-6xl">
              YOUR RIDE,
              <br />
              <span className="text-white/40">YOUR WAY.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-white/60">
            Renting a bicycle has never been easier. Follow three
            simple steps and get ready for your next adventure.
          </p>
        </div>

        {/* Steps */}
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon

            return (
              <article
                key={step.number}
                className="group relative rounded-xl border border-white/10 bg-white/[0.03] p-8 transition duration-300 hover:-translate-y-2 hover:border-white/30 hover:bg-white/[0.06]"
              >
                <div className="mb-12 flex items-center justify-between">
                  <span className="font-['Space_Grotesk'] text-5xl font-bold text-white/15">
                    {step.number}
                  </span>

                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#111111] transition group-hover:rotate-12">
                    <Icon size={25} />
                  </div>
                </div>

                <h3 className="font-['Space_Grotesk'] text-2xl font-bold text-white">
                  {step.title}
                </h3>

                <p className="mt-4 min-h-20 text-sm leading-7 text-white/55">
                  {step.description}
                </p>

                <div className="mt-8 flex items-center gap-2 border-t border-white/10 pt-5 text-xs font-bold tracking-widest text-white/70">
                  <CheckCircle2 size={15} />
                  EASY RENTAL PROCESS
                </div>

                <ArrowUpRight
                  size={20}
                  className="absolute right-8 top-8 text-white/20 transition group-hover:text-white"
                />
              </article>
            )
          })}
        </div>

        {/* Bottom Banner */}
        <div className="mt-8 flex flex-col justify-between gap-6 rounded-xl border border-white/10 bg-[#1C1C1C] p-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-white/50">
              READY FOR YOUR NEXT ADVENTURE?
            </p>

            <h3 className="mt-2 font-['Space_Grotesk'] text-2xl font-bold text-white sm:text-3xl">
              LET'S FIND YOUR RIDE.
            </h3>
          </div>

          <a
            href="#bikes"
            className="inline-flex items-center justify-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-bold text-[#111111] transition hover:bg-[#DDDDDD]"
          >
            EXPLORE BIKES
            <ArrowUpRight size={18} />
          </a>
        </div>

      </div>
    </section>
  )
}

export default HowItWorks
