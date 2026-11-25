
import { Bike, Menu, X } from 'lucide-react'
import { useState } from 'react'

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Our Bikes', href: '#bikes' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'About Us', href: '#about' },
  ]

  return (
    <header className="absolute top-0 z-50 w-full">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        {/* Logo */}
        <a href="#home" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C6F36B] text-[#17251D]">
            <Bike size={23} strokeWidth={2.5} />
          </div>

          <span className="font-['Space_Grotesk'] text-2xl font-bold tracking-tight text-white">
            DEROJAH<span className="text-[#C6F36B]">.</span>
          </span>
        </a>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 rounded-full border border-white/15 bg-white/10 px-8 py-3 backdrop-blur-md md:flex">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-white/80 transition hover:text-[#C6F36B]"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Desktop Button */}
        <a
          href="#bikes"
          className="hidden rounded-full bg-[#C6F36B] px-6 py-3 text-sm font-bold text-[#17251D] transition hover:bg-white md:block"
        >
          RENT A BIKE
        </a>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-white md:hidden"
          aria-label="Toggle navigation"
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="mx-6 rounded-2xl border border-white/10 bg-[#17251D] p-6 md:hidden">
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-sm font-medium text-white"
              >
                {link.name}
              </a>
            ))}

            <a
              href="#bikes"
              onClick={() => setIsOpen(false)}
              className="rounded-full bg-[#C6F36B] px-5 py-3 text-center text-sm font-bold text-[#17251D]"
            >
              RENT A BIKE
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
