import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Handshake,
  MapPin,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { FadeInUp, SectionHeader } from '../components/MotionPrimitives'
import { INSTITUTIONS, SAMPLE_EVENTS } from '../data/siteData'
import { usePublicResource } from '../utils/usePublicData'

const HERO_SLIDES = [
  {
    src: '/images/hero-campus.jpg',
    alt: 'Dr. D. Y. Patil Educational Federation Modern Campus Courtyard',
  },
  {
    src: '/images/hero-slide-1.webp',
    alt: 'Faculty and Students at Dr. D. Y. Patil College of Engineering and Innovation',
  },
  {
    src: '/images/hero-slide-2.webp',
    alt: 'Dr. D. Y. Patil College of Engineering and Innovation Campus Building',
  },
]

const QUICK_ACCESS_CARDS = [
  {
    title: 'For Corporate Partners',
    icon: Handshake,
    accent: 'bg-[#EEF0FA] text-[#3E4095]',
    bullets: [
      'Collaborate with our institutions.',
      'Recruit talented students.',
      'Connect with our faculty and leadership.',
    ],
    cta: 'Explore Corporate Relations',
    to: '/corporate-relations',
  },
  {
    title: 'For Job Seekers',
    icon: Briefcase,
    accent: 'bg-[#FDF2F2] text-[#DF292E]',
    bullets: [
      'Explore faculty and staff vacancies.',
      'Discover opportunities across our institutions.',
      'Submit your application.',
    ],
    cta: 'Explore Careers',
    to: '/careers',
  },
  {
    title: 'Campus Events & Activities',
    icon: Calendar,
    accent: 'bg-[#EEF0FA] text-[#3E4095]',
    bullets: [
      'Explore institutional events.',
      'View workshops, seminars and conferences.',
      'Discover academic and cultural activities.',
    ],
    cta: 'Explore Events',
    to: '/events',
  },
]

const HR_PILLARS = [
  {
    title: 'Academic Talent Acquisition',
    desc: 'Structured recruitment for qualified faculty, researchers, technical specialists, and administrative professionals.',
  },
  {
    title: 'Continuous Faculty Development',
    desc: 'Supporting FDPs, research publications, certifications, and academic leadership pathways.',
  },
  {
    title: 'Inclusive Workplace Culture',
    desc: 'Fostering collegiality, transparency, employee recognition, and professional well-being.',
  },
  {
    title: 'Industry–Academia Synergy',
    desc: 'Partnering with corporate leaders for recruitment, internships, expert talks, and MoUs.',
  },
]

const PARTNER_PLACEHOLDERS = [
  'Technology Partner Slot',
  'Enterprise Recruitment Slot',
  'Management Advisory Slot',
  'R&D Collaboration Slot',
  'Internship Partner Slot',
  'Industry MoU Slot',
]

export default function HomePage() {
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [activeSlide, setActiveSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [liveEvents] = usePublicResource('/api/public/events', 'events', SAMPLE_EVENTS)
  const [cms] = usePublicResource('/api/public/content', 'content', {})
  const featuredEvents = liveEvents.slice(0, 8)

  useEffect(() => {
    if (isPaused) return
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [isPaused, activeSlide])

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
  }

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)
  }

  return (
    <div className="bg-white">
      {/* 1. Hero Section – Automatic Image Slider */}
      <section
        className="relative overflow-hidden bg-[#1E2052] min-h-[600px] lg:min-h-[660px] flex items-center"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <AnimatePresence mode="sync">
          <motion.div
            key={HERO_SLIDES[activeSlide].src}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.9, ease: 'easeInOut' }, scale: { duration: 6, ease: 'easeOut' } }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${HERO_SLIDES[activeSlide].src}')` }}
            role="img"
            aria-label={HERO_SLIDES[activeSlide].alt}
          />
        </AnimatePresence>

        <div
          className="absolute inset-0 bg-gradient-to-r from-[#1E2052]/92 via-[#1E2052]/80 to-[#3E4095]/55 z-[1]"
          aria-hidden="true"
        />

        {/* Subtle Previous / Next Carousel Arrows */}
        <button
          type="button"
          onClick={handlePrevSlide}
          aria-label="Previous hero slide"
          className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 border border-white/25 text-white backdrop-blur-sm transition-all duration-200 absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={handleNextSlide}
          aria-label="Next hero slide"
          className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 border border-white/25 text-white backdrop-blur-sm transition-all duration-200 absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-14 lg:px-16 py-20 lg:py-28 w-full">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/25 backdrop-blur-sm text-xs font-semibold tracking-wider uppercase text-white mb-6"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#DF292E]" />
              <span>Dr. D. Y. Patil Educational Federation • HR &amp; Corporate Relations</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.12]"
            >
              {cms.hero_headline || 'Connecting Talent, Academia & Industry'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mt-6 text-lg sm:text-xl text-slate-200 leading-relaxed max-w-2xl"
            >
              {cms.hero_subtitle ||
                'Building meaningful opportunities through people, partnerships and professional excellence at Dr. D. Y. Patil Educational Federation.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/careers"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#DF292E] text-white font-bold text-sm sm:text-base shadow-lg hover:bg-[#B91C21] hover:-translate-y-0.5 transition-all duration-250"
              >
                <span>Explore Opportunities</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/corporate-relations"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white text-[#3E4095] font-bold text-sm sm:text-base shadow-lg hover:bg-[#EEF0FA] hover:-translate-y-0.5 transition-all duration-250"
              >
                <span>Partner With Us</span>
                <Handshake className="w-4 h-4" />
              </Link>
              <Link
                to="/events"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border-2 border-white/60 text-white font-semibold text-sm sm:text-base hover:bg-white/15 hover:border-white transition-all duration-250"
              >
                <span>Discover Campus Life</span>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Subtle Slide Indicators / Dots */}
        <div
          className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5"
          role="tablist"
          aria-label="Hero slide indicators"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Show slide ${idx + 1}`}
              aria-selected={activeSlide === idx}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                activeSlide === idx
                  ? 'w-7 bg-white shadow-sm'
                  : 'w-2 bg-white/45 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Quick Access Sections */}
      <section className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {QUICK_ACCESS_CARDS.map((card, idx) => {
            const Icon = card.icon
            return (
              <FadeInUp key={card.title} delay={idx * 0.08}>
                <div className="h-full bg-white rounded-2xl p-7 shadow-[0_12px_35px_rgba(15,23,42,0.08)] border border-slate-200/80 hover:border-[#3E4095]/40 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(62,64,149,0.12)] transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className={`w-12 h-12 rounded-xl ${card.accent} flex items-center justify-center mb-5`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mb-4">{card.title}</h2>
                    <ul className="space-y-2.5 text-sm text-slate-600 mb-6">
                      {card.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#DF292E] mt-0.5 shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    to={card.to}
                    className="inline-flex items-center justify-between w-full px-4 py-3 rounded-lg bg-[#EEF0FA] text-[#3E4095] font-semibold text-sm hover:bg-[#3E4095] hover:text-white transition-colors duration-250 group"
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-250 group-hover:translate-x-1" />
                  </Link>
                </div>
              </FadeInUp>
            )
          })}
        </div>
      </section>

      {/* 3. Our Institutions */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Federation Campuses"
            title="Our Institutions"
            description="Two premier institutions united under Dr. D. Y. Patil Educational Federation, advancing engineering innovation and management leadership."
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {INSTITUTIONS.map((inst, idx) => (
              <FadeInUp key={inst.id} delay={idx * 0.1}>
                <div className="h-full bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col group">
                  <div className="relative h-64 overflow-hidden bg-slate-100">
                    <img
                      src={inst.image}
                      alt={inst.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-2">
                        <MapPin className="w-3.5 h-3.5 text-[#DF292E]" />
                        <span>{inst.location}</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug mb-3">
                        {inst.name}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-5">
                        {inst.description}
                      </p>
                      <ul className="space-y-2 mb-6">
                        {inst.highlights.map((item) => (
                          <li key={item} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#DF292E]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <a
                      href={inst.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border-2 border-[#3E4095] text-[#3E4095] font-bold text-sm hover:bg-[#3E4095] hover:text-white transition-colors duration-250 w-fit"
                    >
                      <span>Explore Institution</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </FadeInUp>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Latest Events & Activities */}
      <section className="py-20 bg-slate-50 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-[#EEF0FA] text-[#3E4095] mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#DF292E]" />
                Campus Highlights
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                Latest Events &amp; Activities
              </h2>
              <p className="mt-2 text-slate-600 max-w-2xl">
                {cms.events_section_subtitle ||
                  'Academic workshops, faculty development programmes, and industry interactions across our campuses.'}
              </p>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#3E4095] text-white font-semibold text-sm hover:bg-[#2B2D6E] transition-colors duration-250 shrink-0 w-fit"
            >
              <span>View All Events</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredEvents.map((evt, idx) => (
              <FadeInUp key={evt.id} delay={idx * 0.06}>
                <article className="h-full bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col group">
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    <img
                      src={evt.image}
                      alt={evt.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-[#DF292E] uppercase tracking-wider mb-1.5">
                        {evt.date}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 leading-snug mb-2 group-hover:text-[#3E4095] transition-colors">
                        {evt.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-4">
                        {evt.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(evt)}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#3E4095] hover:text-[#DF292E] transition-colors duration-200 cursor-pointer w-fit"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              </FadeInUp>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Corporate Partners Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <FadeInUp className="lg:col-span-6 order-2 lg:order-1">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-[#FDF2F2] text-[#DF292E] mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3E4095]" />
                Corporate Relations
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Building Stronger Industry–Academia Connections
              </h2>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed">
                We welcome organisations looking to collaborate with our institutions through
                recruitment, internships, research, industry interactions and knowledge-sharing
                initiatives.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/corporate-relations#enquiry"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#3E4095] text-white font-semibold text-sm hover:bg-[#2B2D6E] transition-colors duration-250"
                >
                  <span>Recruit Talent</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/corporate-relations"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#DF292E] text-white font-semibold text-sm hover:bg-[#B91C21] transition-colors duration-250"
                >
                  <span>Propose a Partnership</span>
                </Link>
                <Link
                  to="/corporate-relations#enquiry"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 text-slate-700 font-semibold text-sm hover:border-[#3E4095] hover:text-[#3E4095] transition-colors duration-250"
                >
                  <span>Contact HR</span>
                </Link>
              </div>
            </FadeInUp>

            <FadeInUp delay={0.1} className="lg:col-span-6 order-1 lg:order-2">
              <div className="rounded-2xl overflow-hidden shadow-xl border border-slate-200 group">
                <img
                  src="/images/corporate-event.jpg"
                  alt="Industry–Academia Collaboration at Dr. D. Y. Patil Educational Federation"
                  className="w-full h-[360px] object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </FadeInUp>
          </div>

          {/* Neutral Partner Logo Placeholders */}
          <FadeInUp delay={0.15} className="mt-14 pt-10 border-t border-slate-200">
            <p className="text-center text-xs font-semibold uppercase tracking-widest text-slate-500 mb-6">
              Industry &amp; Academic Partner Network
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {PARTNER_PLACEHOLDERS.map((slot) => (
                <div
                  key={slot}
                  className="h-20 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center px-3 text-center hover:border-[#3E4095]/50 hover:bg-[#EEF0FA]/40 transition-colors duration-250"
                >
                  <Building2 className="w-4 h-4 text-slate-400 mb-1" />
                  <span className="text-[11px] font-medium text-slate-500">{slot}</span>
                </div>
              ))}
            </div>
          </FadeInUp>
        </div>
      </section>

      {/* 6. Careers & Recruitment Highlight – Build Your Career With D. Y. Patil */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <FadeInUp className="max-w-7xl mx-auto rounded-3xl overflow-hidden bg-gradient-to-r from-[#3E4095] via-[#2B2D6E] to-[#1E2052] text-white shadow-2xl relative">
          <div
            className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-[#DF292E]/25 to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative z-10 px-8 py-14 sm:px-14 sm:py-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.16em] text-amber-300 mb-3">
                Careers at Dr. D. Y. Patil Educational Federation
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Build Your Career With D. Y. Patil
              </h2>
              <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed">
                Be part of an environment that encourages learning, innovation and professional
                growth.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <Link
                to="/careers"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white text-[#3E4095] font-bold text-sm hover:bg-[#EEF0FA] transition-colors duration-250"
              >
                <span>View Open Positions</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/careers#apply"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#DF292E] text-white font-bold text-sm hover:bg-[#B91C21] shadow-lg transition-colors duration-250"
              >
                <span>Apply Now</span>
              </Link>
            </div>
          </div>
        </FadeInUp>
      </section>

      {/* 7. About Our HR Department */}
      <section id="about-hr" className="py-20 bg-slate-50 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <FadeInUp className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200 group">
                <img
                  src="/images/hr-collaboration.jpg"
                  alt="HR Leadership and Faculty Collaboration at Dr. D. Y. Patil Educational Federation"
                  className="w-full h-[380px] sm:h-[430px] object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-md border border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#3E4095] text-white flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      Federation-Wide HR &amp; Talent Excellence
                    </div>
                    <div className="text-xs text-slate-600">
                      Supporting faculty, staff, and industry partnerships across DYPCOEI &amp; DYPIMED
                    </div>
                  </div>
                </div>
              </div>
            </FadeInUp>

            <FadeInUp delay={0.1} className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-[#EEF0FA] text-[#3E4095] mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#DF292E]" />
                About Our HR Department
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                {cms.about_hr_heading || 'People Are at the Heart of Our Institution'}
              </h2>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed">
                {cms.about_hr_description ||
                  'Our HR department supports institutional growth by attracting talented professionals, encouraging employee development, strengthening workplace culture and building meaningful relationships with industry partners.'}
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {HR_PILLARS.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="bg-white p-4 rounded-xl border border-slate-200/90 hover:border-[#3E4095]/40 transition-colors duration-250"
                  >
                    <h3 className="text-sm font-bold text-[#3E4095] mb-1">{pillar.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{pillar.desc}</p>
                  </div>
                ))}
              </div>
            </FadeInUp>
          </div>
        </div>
      </section>

      {/* Event Details Modal */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedEvent(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-52">
                <img
                  src={selectedEvent.image}
                  alt={selectedEvent.title}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-slate-800 hover:bg-white shadow cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF0FA] text-[#3E4095]">
                    {selectedEvent.institution}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FDF2F2] text-[#DF292E]">
                    {selectedEvent.date}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{selectedEvent.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {selectedEvent.description}
                </p>
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 mb-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Key Highlights
                  </div>
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {selectedEvent.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#3E4095] mt-0.5 shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Close
                  </button>
                  <Link
                    to="/events"
                    className="px-4 py-2 rounded-lg bg-[#3E4095] text-white text-sm font-semibold hover:bg-[#2B2D6E]"
                  >
                    Explore All Events
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
