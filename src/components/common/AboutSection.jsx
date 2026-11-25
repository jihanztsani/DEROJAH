
import { ArrowUpRight, Bike, Compass, ShieldCheck } from 'lucide-react'

const features = [
  {
    icon: Bike,
    title: 'Quality Bikes',
    description: 'Well-maintained bicycles ready for your next journey.',
  },
  {
    icon: Compass,
    title: 'Explore Freely',
    description: 'Discover new places and enjoy every moment of the ride.',
  },
  {
    icon: ShieldCheck,
    title: 'Easy Experience',
    description: 'Simple booking and convenient bicycle pickup.',
  },
]

function AboutSection() {
  return (
    <section id="about" className="bg-[#F3F2EA] px-6 py-24 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Main Content */}
        <div className="grid items-center gap-14 lg:grid-cols-2">

          {/* Image */}
          <div className="relative">
            <div className="overflow-hidden rounded-2xl">
              <img
                src="https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=85"
                alt="Cycling adventure"
                className="h-[420px] w-full object-cover transition duration-700 hover:scale-105 md:h-[540px]"
              />
            </div>

            {/* Floating Badge */}
            <div className="absolute -bottom-7 -right-3 rounded-2xl bg-[#C6F36B] p-6 shadow-xl sm:right-6">
              <p className="font-['Space_Grotesk'] text-4xl font-bold text-[#17251D]">
                RIDE.
              </p>
              <p className="mt-1 text-xs font-bold tracking-[0.2em] text-[#304D38]">
                EXPLORE. REPEAT.
              </p>
            </div>
          </div>

          {/* Text Content */}
          <div className="pt-4 lg:pt-0">
            <p className="mb-5 text-xs font-bold tracking-[0.3em] text-[#52704C]">
              GET TO KNOW US
            </p>

            <h2 className="font-['Space_Grotesk'] text-4xl font-bold leading-tight text-[#17251D] sm:text-5xl md:text-6xl">
              MORE THAN
              <br />
              JUST A <span className="text-[#8A9488]">RIDE.</span>
            </h2>

            <p className="mt-7 text-base leading-8 text-[#666D65]">
              Derojah is a bicycle rental platform created to make
              cycling more accessible, convenient, and enjoyable.
              We believe every ride is an opportunity to explore,
              discover, and experience something new.
            </p>

            <p className="mt-4 text-base leading-8 text-[#666D65]">
              Whether you are exploring the city, enjoying a casual
              ride, or seeking a new adventure, Derojah is here to
              help you find the right bicycle for your journey.
            </p>

            <a
              href="#bikes"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#17251D] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#304D38]"
            >
              EXPLORE DEROJAH
              <ArrowUpRight size={18} />
            </a>
          </div>
        </div>

        {/* Features */}
        <div className="mt-28 grid gap-10 border-t border-[#DDE0D7] pt-12 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <div key={feature.title} className="flex gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#C6F36B] text-[#17251D]">
                  <Icon size={22} />
                </div>

                <div>
                  <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#17251D]">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#777F75]">
                    {feature.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}

export default AboutSection
