import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Calendar, CheckCircle2, Search, X } from 'lucide-react'
import { FadeInUp } from '../components/MotionPrimitives'
import { SAMPLE_EVENTS } from '../data/siteData'
import { usePublicResource } from '../utils/usePublicData'

const STATUS_TABS = ['All Events', 'Upcoming Events', 'Past Events']

const EVENT_CATEGORIES = [
  'All Categories',
  'Workshops',
  'Seminars',
  'Faculty Development Programmes',
  'Corporate Interaction Sessions',
  'Campus Activities',
]

export default function EventsPage() {
  const [searchParams] = useSearchParams()
  const [statusFilter, setStatusFilter] = useState('All Events')
  const [categoryFilter, setCategoryFilter] = useState('All Categories')
  const [query, setQuery] = useState('')
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [liveEvents] = usePublicResource('/api/public/events', 'events', SAMPLE_EVENTS)

  useEffect(() => {
    const st = searchParams.get('status')
    const cat = searchParams.get('category')
    if (st && STATUS_TABS.includes(st)) setStatusFilter(st)
    if (cat && EVENT_CATEGORIES.includes(cat)) setCategoryFilter(cat)
  }, [searchParams])

  const filteredEvents = liveEvents.filter((evt) => {
    const matchStatus = statusFilter === 'All Events' || evt.status === statusFilter
    const matchCategory =
      categoryFilter === 'All Categories' || evt.category === categoryFilter
    const q = query.trim().toLowerCase()
    const matchQuery =
      !q ||
      evt.title.toLowerCase().includes(q) ||
      evt.description.toLowerCase().includes(q) ||
      evt.institution.toLowerCase().includes(q)
    return matchStatus && matchCategory && matchQuery
  })

  return (
    <div className="bg-white">
      {/* Banner */}
      <section className="relative bg-[#1E2052] text-white py-20 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: "url('/images/hero-campus.jpg')" }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-white/15 border border-white/25 mb-4">
            <Calendar className="w-3.5 h-3.5 text-[#DF292E]" />
            Events &amp; Activities
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-3xl leading-tight">
            Institutional Events, Workshops &amp; Corporate Sessions
          </h1>
          <p className="mt-5 text-lg text-slate-200 max-w-2xl leading-relaxed">
            Explore academic workshops, faculty development programmes, industry interactions, and
            campus life across DYPCOEI and DYPIMED.
          </p>
        </div>
      </section>

      {/* Filters & Grid */}
      <section className="py-16 bg-slate-50 min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Status Tabs & Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap gap-2">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                    statusFilter === tab
                      ? 'bg-[#3E4095] text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-[#3E4095] hover:text-[#3E4095]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events or institutions..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
              />
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2 mb-10">
            {EVENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-200 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#DF292E] text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-[#DF292E] hover:text-[#DF292E]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Event Cards Grid */}
          {filteredEvents.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <p className="text-slate-600 mb-4">
                No events match your current filter or search query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('All Events')
                  setCategoryFilter('All Categories')
                  setQuery('')
                }}
                className="px-5 py-2.5 rounded-lg bg-[#3E4095] text-white text-sm font-semibold hover:bg-[#2B2D6E] cursor-pointer"
              >
                Show All Events
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredEvents.map((evt, idx) => (
                <FadeInUp key={evt.id} delay={idx * 0.05}>
                  <article className="h-full bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col group">
                    <div className="relative h-52 overflow-hidden bg-slate-100">
                      <img
                        src={evt.image}
                        alt={evt.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-xs font-semibold text-[#DF292E] mb-1.5">
                          {evt.date}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 leading-snug mb-2 group-hover:text-[#3E4095] transition-colors">
                          {evt.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed mb-5">
                          {evt.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedEvent(evt)}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#3E4095] hover:text-[#DF292E] transition-colors cursor-pointer w-fit"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                </FadeInUp>
              ))}
            </div>
          )}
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
              <div className="relative h-56">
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
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="px-5 py-2.5 rounded-lg bg-[#3E4095] text-white text-sm font-semibold hover:bg-[#2B2D6E] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
