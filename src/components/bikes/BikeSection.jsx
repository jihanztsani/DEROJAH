
import { Link } from 'react-router-dom'
import { ArrowUpRight, Bike } from 'lucide-react'
import { bikes } from '../../data/bikes'

function BikeSection() {
  return (
    <section
      id="bikes"
      className="bg-[#F5F5F5] px-6 py-24 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-4 text-xs font-bold tracking-[0.3em] text-[#777777]">
              FIND YOUR PERFECT RIDE
            </p>

            <h2 className="font-['Space_Grotesk'] text-4xl font-bold leading-[1.05] tracking-tight text-[#111111] sm:text-5xl md:text-6xl">
              CHOOSE YOUR
              <br />
              <span className="text-[#999999]">RIDE STYLE.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-[#777777]">
            From city cruising to off-road adventures, find the right
            bicycle for every journey with Derojah.
          </p>
        </div>

        {/* Bike Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bikes.map((bike) => (
            <article
              key={bike.id}
              className="group overflow-hidden rounded-xl border border-[#E5E5E5] bg-white transition duration-300 hover:border-[#BBBBBB] hover:shadow-[0_12px_35px_rgba(0,0,0,0.06)]"
            >
              {/* Image */}
              <div className="relative h-64 overflow-hidden bg-[#EAEAEA]">
                <img
                  src={bike.image}
                  alt={bike.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                {/* Bike Tag */}
                <span className="absolute left-5 top-5 rounded-full border border-white/30 bg-black/80 px-4 py-2 text-[10px] font-bold tracking-widest text-white backdrop-blur-sm">
                  {bike.tag}
                </span>

                {/* Detail Button */}
                <Link
                  to={`/bikes/${bike.slug}`}
                  aria-label={`View ${bike.name}`}
                  className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#111111] transition duration-300 hover:bg-[#111111] hover:text-white"
                >
                  <ArrowUpRight size={20} />
                </Link>
              </div>

              {/* Content */}
              <div className="p-6">

                {/* Category */}
                <p className="mb-2 text-[10px] font-bold tracking-[0.2em] text-[#888888]">
                  {bike.category}
                </p>

                {/* Bike Name */}
                <h3 className="font-['Space_Grotesk'] text-2xl font-bold text-[#111111]">
                  {bike.name}
                </h3>

                {/* Description */}
                <p className="mt-3 min-h-12 text-sm leading-6 text-[#777777]">
                  {bike.description}
                </p>

                {/* Price */}
                <div className="mt-6 flex items-end justify-between border-t border-[#EEEEEE] pt-5">
                  <div>
                    <p className="text-xs text-[#999999]">
                      Starting from
                    </p>

                    <p className="mt-1 font-['Space_Grotesk'] text-xl font-bold text-[#111111]">
                      Rp{bike.price.toLocaleString('id-ID')}
                      <span className="ml-1 text-xs font-normal text-[#888888]">
                        / {bike.unit}
                      </span>
                    </p>
                  </div>

                  <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#555555]">
                    <Bike size={16} strokeWidth={1.8} />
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
