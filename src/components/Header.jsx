import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Menu, X, ArrowRight, Building2, ShieldCheck } from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About HR', to: '/#about-hr' },
  {
    label: 'Events & Activities',
    to: '/events',
    dropdown: [
      { label: 'All Events & Activities', to: '/events' },
      { label: 'Upcoming Events', to: '/events?status=Upcoming%20Events' },
      { label: 'Faculty Development Programmes', to: '/events?category=Faculty%20Development%20Programmes' },
      { label: 'Corporate Interaction Sessions', to: '/events?category=Corporate%20Interaction%20Sessions' },
    ],
  },
  {
    label: 'Corporate Relations',
    to: '/corporate-relations',
    dropdown: [
      { label: 'Partner With Us', to: '/corporate-relations' },
      { label: 'Collaboration Opportunities', to: '/corporate-relations#opportunities' },
      { label: 'Submit Corporate Enquiry', to: '/corporate-relations#enquiry' },
    ],
  },
  { label: 'Careers', to: '/careers' },
  { label: 'Contact Us', to: '/#contact' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setOpenDropdown(null)
  }, [location.pathname, location.search, location.hash])

  const handleNavClick = (to) => {
    setMobileOpen(false)
    setOpenDropdown(null)
    if (to.startsWith('/#')) {
      const id = to.slice(2)
      if (location.pathname !== '/') {
        navigate('/')
        setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
        }, 120)
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
      }
      return
    }
    navigate(to)
  }

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/' && !location.hash
    if (to.startsWith('/#')) return false
    return location.pathname === to.split('?')[0] && !to.includes('category=')
  }

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-[0_4px_24px_rgba(15,23,42,0.08)] border-b border-slate-200/80'
          : 'bg-white border-b border-slate-200'
      }`}
    >
      {/* Top Institutional Utility Bar */}
      <div className="bg-[#1E2052] text-white text-xs py-1.5 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-200">
            <Building2 className="w-3.5 h-3.5 text-[#DF292E]" />
            <span>
              Dr. D. Y. Patil Educational Federation • Human Resources &amp; Corporate Relations Portal
            </span>
          </div>
          <div className="flex items-center gap-5 text-slate-200">
            <a
              href="https://www.dypcoei.edu.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors duration-200 underline-offset-2 hover:underline"
            >
              DYPCOEI
            </a>
            <span className="text-white/30">|</span>
            <a
              href="https://dypimed.edu.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors duration-200 underline-offset-2 hover:underline"
            >
              DYPIMED
            </a>
            <span className="text-white/30">|</span>
            <a
              href="mailto:hr@dypatilef.com"
              className="text-slate-200 hover:text-white transition-colors duration-200 font-medium"
            >
              hr@dypatilef.com
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 sm:h-22 gap-4">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-3.5 group shrink-0 focus:outline-none"
          >
            <img
              src="/images/dyp-logo.png"
              alt="Dr. D. Y. Patil Educational Federation Official Logo"
              className="h-14 sm:h-16 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <div className="leading-tight">
              <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#DF292E]">
                Dr. D. Y. Patil Educational Federation
              </div>
              <div className="text-base sm:text-lg font-extrabold text-[#3E4095] tracking-tight">
                HR &amp; Corporate Relations
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) => {
              const hasDropdown = Boolean(item.dropdown)
              const active = isActive(item.to)
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => hasDropdown && setOpenDropdown(item.label)}
                  onMouseLeave={() => hasDropdown && setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.to)}
                    className={`group relative flex items-center gap-1 px-3 py-2 text-sm font-semibold rounded-md transition-colors duration-200 cursor-pointer ${
                      active
                        ? 'text-[#3E4095] bg-[#EEF0FA]'
                        : 'text-slate-700 hover:text-[#3E4095] hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.label}</span>
                    {hasDropdown && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          openDropdown === item.label ? 'rotate-180 text-[#DF292E]' : ''
                        }`}
                      />
                    )}
                    <span
                      className={`absolute bottom-0.5 left-3 right-3 h-0.5 bg-[#DF292E] rounded-full transition-transform duration-250 origin-left ${
                        active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </button>

                  {/* Smooth Dropdown */}
                  <AnimatePresence>
                    {hasDropdown && openDropdown === item.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.2 }}
                        className="absolute left-0 top-full pt-2 w-64 z-50"
                      >
                        <div className="bg-white rounded-xl shadow-xl border border-slate-200/90 py-2 overflow-hidden">
                          {item.dropdown.map((sub) => (
                            <button
                              key={sub.label}
                              type="button"
                              onClick={() => handleNavClick(sub.to)}
                              className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-[#3E4095] hover:bg-[#EEF0FA] transition-colors duration-200 flex items-center justify-between cursor-pointer"
                            >
                              <span>{sub.label}</span>
                              <ArrowRight className="w-3.5 h-3.5 opacity-50" />
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </nav>

          {/* Primary CTA + Admin Login + Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleNavClick('/careers#apply')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#DF292E] text-white text-sm font-bold shadow-sm hover:bg-[#B91C21] hover:shadow-md transition-all duration-250 cursor-pointer whitespace-nowrap"
            >
              <span>Apply Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              to="/admin/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-2 border-[#3E4095] text-[#3E4095] text-sm font-bold hover:bg-[#3E4095] hover:text-white transition-all duration-250 whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Login</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="xl:hidden p-2 rounded-lg text-slate-700 hover:text-[#3E4095] hover:bg-slate-100 transition-colors duration-200 cursor-pointer"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="xl:hidden bg-white border-t border-slate-200 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
              {NAV_ITEMS.map((item) => (
                <div key={item.label} className="border-b border-slate-100 last:border-none pb-1">
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.to)}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-[#EEF0FA] hover:text-[#3E4095] transition-colors duration-200 cursor-pointer"
                  >
                    {item.label}
                  </button>
                  {item.dropdown && (
                    <div className="pl-4 space-y-1 pb-2">
                      {item.dropdown.map((sub) => (
                        <button
                          key={sub.label}
                          type="button"
                          onClick={() => handleNavClick(sub.to)}
                          className="w-full text-left px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-[#3E4095] hover:bg-slate-50 transition-colors duration-200 cursor-pointer"
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="pt-3 space-y-2">
                <button
                  type="button"
                  onClick={() => handleNavClick('/careers#apply')}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#DF292E] text-white text-sm font-bold hover:bg-[#B91C21] transition-colors duration-250 cursor-pointer"
                >
                  <span>Apply Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to="/admin/login"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border-2 border-[#3E4095] text-[#3E4095] text-sm font-bold hover:bg-[#3E4095] hover:text-white transition-colors duration-250"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Login</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
