
import { ArrowUpRight, Bike } from 'lucide-react'

const bikes = [
  {
    id: 1,
    name: 'Mountain Bike',
    category: 'OFF-ROAD SERIES',
    description: 'Explore challenging trails and discover new adventures.',
    price: 'Rp15.000',
    unit: '/ hour',
    image:
      'https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&w=1000&q=85',
    tag: 'ADVENTURE',
  },
  {
    id: 2,
    name: 'City Bike',
    category: 'URBAN SERIES',
    description: 'Enjoy a comfortable ride through the city streets.',
    price: 'Rp10.000',
    unit: '/ hour',
    image:
      'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1000&q=85',
    tag: 'POPULAR',
  },
  {
    id: 3,
    name: 'Road Bike',
    category: 'PERFORMANCE SERIES',
    description: 'Experience speed, efficiency, and longer journeys.',
    price: 'Rp20.000',
    unit: '/ hour',
    image:
      'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=1000&q=85',
    tag: 'PERFORMANCE',
  },
]

function BikeSection() {
  return (
    <section id="bikes" className="bg-[#F3F2EA] px-6 py-24 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-4 text-xs font-bold tracking-[0.3em] text-[#52704C]">
              FIND YOUR PERFECT RIDE
            </p>

            <h2 className="font-['Space_Grotesk'] text-4xl font-bold text-[#17251D] sm:text-5xl md:text-6xl">
              CHOOSE YOUR
              <br />
              <span className="text-[#8A9488]">RIDE STYLE.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-[#666D65]">
            From city cruising to off-road adventures, find the right
            bicycle for every journey with Derojah.
          </p>
        </div>

        {/* Bike Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bikes.map((bike) => (
            <article
              key={bike.id}
              className="group overflow-hidden rounded-2xl bg-white"
            >
              {/* Image */}
              <div className="relative h-64 overflow-hidden bg-[#E4E7DF]">
                <img
                  src={bike.image}
                  alt={bike.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <span className="absolute left-5 top-5 rounded-full bg-[#C6F36B] px-4 py-2 text-[10px] font-bold tracking-widest text-[#17251D]">
                  {bike.tag}
                </span>

                <button
                  type="button"
                  aria-label={`View ${bike.name}`}
                  className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#17251D] transition group-hover:bg-[#C6F36B]"
                >
                  <ArrowUpRight size={20} />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                <p className="mb-2 text-[10px] font-bold tracking-[0.2em] text-[#7B8779]">
                  {bike.category}
                </p>

                <h3 className="font-['Space_Grotesk'] text-2xl font-bold text-[#17251D]">
                  {bike.name}
                </h3>

                <p className="mt-3 min-h-12 text-sm leading-6 text-[#777F75]">
                  {bike.description}
                </p>

                <div className="mt-6 flex items-end justify-between border-t border-[#E8EAE4] pt-5">
                  <div>
                    <p className="text-xs text-[#858D83]">Starting from</p>

                    <p className="mt-1 font-['Space_Grotesk'] text-xl font-bold text-[#17251D]">
                      {bike.price}
                      <span className="ml-1 text-xs font-normal text-[#858D83]">
                        {bike.unit}
                      </span>
                    </p>
                  </div>

                  <span className="flex items-center gap-2 text-xs font-bold text-[#304D38]">
                    <Bike size={16} />
                    DEROJAH
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  )
}

export default BikeSection
