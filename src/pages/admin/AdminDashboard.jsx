import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Handshake,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import EventModal from './EventModal'
import VacancyModal from './VacancyModal'

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'events', label: 'Events & Activities', icon: Calendar },
  { id: 'careers', label: 'Careers & Recruitment', icon: Briefcase },
  { id: 'corporate', label: 'Corporate Relations', icon: Handshake },
  { id: 'content', label: 'Website Content', icon: Globe },
  { id: 'enquiries', label: 'Contact / Enquiries', icon: Mail },
  { id: 'settings', label: 'Admin Settings', icon: Settings },
]

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [toast, setToast] = useState(null)

  // Data states
  const [overview, setOverview] = useState(null)
  const [events, setEvents] = useState([])
  const [vacancies, setVacancies] = useState([])
  const [partnerships, setPartnerships] = useState([])
  const [contentItems, setContentItems] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [adminUsers, setAdminUsers] = useState([])
  const [loading, setLoading] = useState(true)

  // Filters & Modals
  const [eventSearch, setEventSearch] = useState('')
  const [eventCatFilter, setEventCatFilter] = useState('All')
  const [eventTimeFilter, setEventTimeFilter] = useState('All')
  const [eventSort, setEventSort] = useState('desc')
  const [eventModalOpen, setEventModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [viewingEvent, setViewingEvent] = useState(null)

  const [vacancyModalOpen, setVacancyModalOpen] = useState(false)
  const [editingVacancy, setEditingVacancy] = useState(null)
  const [viewingVacancy, setViewingVacancy] = useState(null)

  const [corpModalOpen, setCorpModalOpen] = useState(false)
  const [editingCorp, setEditingCorp] = useState(null)
  const [corpForm, setCorpForm] = useState({
    title: '',
    partner_name: '',
    category: 'Collaboration',
    description: '',
    details: '',
    image: '/images/corporate-event.jpg',
    publish_status: 'Published',
  })

  const [enquirySearch, setEnquirySearch] = useState('')
  const [enquiryTypeFilter, setEnquiryTypeFilter] = useState('All')
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState('All')
  const [viewingEnquiry, setViewingEnquiry] = useState(null)

  const [confirmDelete, setConfirmDelete] = useState(null)
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' })
  const [newAdminForm, setNewAdminForm] = useState({
    name: '',
    email: '',
    username: '',
    password: '',
    role: 'HR_ADMIN',
  })

  const showToast = useCallback((type, message) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }, [])

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      const [ovRes, evRes, vacRes, corpRes, cntRes, enqRes, usrRes] = await Promise.all([
        fetch('/api/admin/overview', { credentials: 'include' }),
        fetch('/api/admin/events', { credentials: 'include' }),
        fetch('/api/admin/vacancies', { credentials: 'include' }),
        fetch('/api/admin/partnerships', { credentials: 'include' }),
        fetch('/api/admin/content', { credentials: 'include' }),
        fetch('/api/admin/enquiries', { credentials: 'include' }),
        fetch('/api/admin/users', { credentials: 'include' }),
      ])
      if (ovRes.ok) setOverview(await ovRes.json())
      if (evRes.ok) setEvents((await evRes.json()).events || [])
      if (vacRes.ok) setVacancies((await vacRes.json()).vacancies || [])
      if (corpRes.ok) setPartnerships((await corpRes.json()).partnerships || [])
      if (cntRes.ok) setContentItems((await cntRes.json()).items || [])
      if (enqRes.ok) setEnquiries((await enqRes.json()).enquiries || [])
      if (usrRes.ok) setAdminUsers((await usrRes.json()).users || [])
    } catch {
      showToast('error', 'Failed to load dashboard data.')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const handleLogout = async () => {
    await logout()
    navigate('/admin/login', { replace: true })
  }

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return
    const { endpoint, label } = confirmDelete
    try {
      const res = await fetch(endpoint, { method: 'DELETE', credentials: 'include' })
      if (!res.ok) throw new Error('Delete failed.')
      showToast('success', `${label} deleted successfully.`)
      setConfirmDelete(null)
      fetchAll()
    } catch (err) {
      showToast('error', err.message)
    }
  }

  const toggleVacancyStatus = async (v) => {
    const nextStatus = v.publish_status === 'Published' ? 'Closed' : 'Published'
    const res = await fetch(`/api/admin/vacancies/${v.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ publish_status: nextStatus }),
    })
    if (res.ok) {
      showToast('success', `Vacancy marked as ${nextStatus}.`)
      fetchAll()
    }
  }

  const handleCorpImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/admin/upload', { method: 'POST', credentials: 'include', body: fd })
    const data = await res.json().catch(() => ({}))
    if (res.ok) setCorpForm((p) => ({ ...p, image: data.url }))
    else showToast('error', data.error || 'Image upload failed.')
  }

  const saveCorpPartnership = async (e) => {
    e.preventDefault()
    const url = editingCorp ? `/api/admin/partnerships/${editingCorp.id}` : '/api/admin/partnerships'
    const method = editingCorp ? 'PUT' : 'POST'
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(corpForm),
    })
    if (res.ok) {
      showToast('success', `Corporate partnership ${editingCorp ? 'updated' : 'added'}.`)
      setCorpModalOpen(false)
      fetchAll()
    } else {
      const data = await res.json().catch(() => ({}))
      showToast('error', data.error || 'Failed to save partnership.')
    }
  }

  const saveWebsiteContent = async (e) => {
    e.preventDefault()
    const updates = contentItems.map((i) => ({ key: i.key, value: i.value }))
    const res = await fetch('/api/admin/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ updates }),
    })
    if (res.ok) {
      showToast('success', 'Website content updated and published.')
      fetchAll()
    } else {
      showToast('error', 'Failed to update content.')
    }
  }

  const updateEnquiryStatus = async (id, status) => {
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      showToast('success', `Enquiry status updated to ${status}.`)
      fetchAll()
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(passwordForm),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      showToast('success', data.message)
      setPasswordForm({ currentPassword: '', newPassword: '' })
    } else {
      showToast('error', data.error || 'Password update failed.')
    }
  }

  const handleCreateAdmin = async (e) => {
    e.preventDefault()
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(newAdminForm),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      showToast('success', `Administrator ${data.user.name} created.`)
      setNewAdminForm({ name: '', email: '', username: '', password: '', role: 'HR_ADMIN' })
      fetchAll()
    } else {
      showToast('error', data.error || 'Failed to create administrator.')
    }
  }

  // Filtered Events
  const filteredEvents = events
    .filter((e) => {
      const matchSearch = !eventSearch || e.title.toLowerCase().includes(eventSearch.toLowerCase())
      const matchCat = eventCatFilter === 'All' || e.category === eventCatFilter
      const matchTime = eventTimeFilter === 'All' || e.time_status === eventTimeFilter
      return matchSearch && matchCat && matchTime
    })
    .sort((a, b) =>
      eventSort === 'desc'
        ? (b.event_date || '').localeCompare(a.event_date || '')
        : (a.event_date || '').localeCompare(b.event_date || '')
    )

  // Filtered Enquiries
  const filteredEnquiries = enquiries.filter((enq) => {
    const q = enquirySearch.toLowerCase()
    const matchQ =
      !q ||
      enq.name.toLowerCase().includes(q) ||
      enq.email.toLowerCase().includes(q) ||
      (enq.company_or_position || '').toLowerCase().includes(q)
    const matchType = enquiryTypeFilter === 'All' || enq.type === enquiryTypeFilter
    const matchStatus = enquiryStatusFilter === 'All' || enq.status === enquiryStatusFilter
    return matchQ && matchType && matchStatus
  })

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Dark Navigation Bar */}
      <header className="bg-[#1E2052] text-white h-16 px-4 sm:px-6 flex items-center justify-between border-b-2 border-[#DF292E] sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((p) => !p)}
            className="lg:hidden p-2 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen((p) => !p)}
            className="hidden lg:inline-flex p-2 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Collapse sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="bg-white p-1 rounded-lg">
              <img src="/images/dyp-logo.png" alt="DYP Logo" className="h-8 w-auto object-contain" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-extrabold tracking-tight">
                D. Y. Patil HR Admin Panel
              </div>
              <div className="text-[11px] text-slate-300 hidden sm:block">
                Content Management &amp; Recruitment Portal
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Database Connected
          </span>

          <div className="hidden sm:block text-right leading-tight">
            <div className="text-xs font-bold text-white">{user?.name}</div>
            <div className="text-[10px] text-amber-300 uppercase tracking-wider">{user?.role}</div>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">View Public Website</span>
          </a>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DF292E] hover:bg-[#B91C21] text-xs font-bold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-xl border flex items-center gap-2.5 text-sm font-semibold ${
            toast.type === 'error'
              ? 'bg-[#FDF2F2] border-[#DF292E]/40 text-[#B91C21]'
              : 'bg-emerald-50 border-emerald-300 text-emerald-800'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-16 left-0 z-30 block' : 'hidden'
          } lg:block bg-white border-r border-slate-200 transition-all duration-200 shrink-0 ${
            sidebarOpen ? 'w-64' : 'lg:w-20'
          }`}
        >
          <nav className="p-3 space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id)
                    setMobileMenuOpen(false)
                  }}
                  title={item.label}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#3E4095] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-[#EEF0FA] hover:text-[#3E4095]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
          {loading ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-sm text-slate-500">
              Loading institutional records...
            </div>
          ) : (
            <>
              {/* 1. DASHBOARD OVERVIEW */}
              {activeTab === 'overview' && overview && (
                <div className="space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-extrabold text-slate-900">Dashboard Overview</h1>
                      <p className="text-sm text-slate-600">
                        Live summary of Dr. D. Y. Patil Educational Federation HR &amp; CMS records.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEvent(null)
                          setEventModalOpen(true)
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#3E4095] text-white text-xs font-bold hover:bg-[#2B2D6E] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Event</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingVacancy(null)
                          setVacancyModalOpen(true)
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#DF292E] text-white text-xs font-bold hover:bg-[#B91C21] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Job Opening</span>
                      </button>
                    </div>
                  </div>

                  {/* KPI Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                    {[
                      { label: 'Total Events', value: overview.stats.totalEvents, color: 'text-[#3E4095]' },
                      { label: 'Upcoming Events', value: overview.stats.upcomingEvents, color: 'text-emerald-600' },
                      { label: 'Past Events', value: overview.stats.pastEvents, color: 'text-slate-700' },
                      { label: 'Active Job Openings', value: overview.stats.activeVacancies, color: 'text-[#3E4095]' },
                      { label: 'Total Applications', value: overview.stats.totalApplications, color: 'text-[#DF292E]' },
                      { label: 'Corporate Enquiries', value: overview.stats.corporateEnquiries, color: 'text-[#3E4095]' },
                    ].map((stat) => (
                      <div key={stat.label} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                        <div className="text-xs font-semibold text-slate-500">{stat.label}</div>
                        <div className={`text-3xl font-extrabold mt-2 ${stat.color}`}>{stat.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Recent Lists */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                      <h2 className="text-sm font-bold text-slate-900 mb-3">Recently Added Events</h2>
                      <div className="space-y-3">
                        {overview.recentEvents.map((e) => (
                          <div key={e.id} className="flex items-center justify-between gap-2 text-xs border-b border-slate-100 pb-2 last:border-none">
                            <div className="truncate font-semibold text-slate-800">{e.title}</div>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              e.time_status === 'Upcoming' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {e.time_status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                      <h2 className="text-sm font-bold text-slate-900 mb-3">Recently Updated Vacancies</h2>
                      <div className="space-y-3">
                        {overview.recentVacancies.map((v) => (
                          <div key={v.id} className="flex items-center justify-between gap-2 text-xs border-b border-slate-100 pb-2 last:border-none">
                            <div className="truncate font-semibold text-slate-800">{v.title}</div>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              v.publish_status === 'Published' ? 'bg-[#EEF0FA] text-[#3E4095]' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {v.publish_status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                      <h2 className="text-sm font-bold text-slate-900 mb-3">Recent Enquiries</h2>
                      {overview.recentEnquiries.length === 0 ? (
                        <p className="text-xs text-slate-500">No enquiries or applications received yet.</p>
                      ) : (
                        <div className="space-y-3">
                          {overview.recentEnquiries.map((q) => (
                            <div key={q.id} className="flex items-center justify-between gap-2 text-xs border-b border-slate-100 pb-2 last:border-none">
                              <div className="truncate">
                                <span className="font-semibold text-slate-800">{q.name}</span>
                                <span className="text-slate-500"> • {q.type}</span>
                              </div>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 shrink-0">
                                {q.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 2. EVENTS & ACTIVITIES */}
              {activeTab === 'events' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-extrabold text-slate-900">Events &amp; Activities Management</h1>
                      <p className="text-sm text-slate-600">
                        Upcoming and Past events are automatically classified using Asia/Kolkata dates.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEvent(null)
                        setEventModalOpen(true)
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#DF292E] text-white text-xs font-bold hover:bg-[#B91C21] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Event</span>
                    </button>
                  </div>

                  {/* Filters */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={eventSearch}
                        onChange={(e) => setEventSearch(e.target.value)}
                        placeholder="Search by event title..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                      />
                    </div>
                    <select
                      value={eventCatFilter}
                      onChange={(e) => setEventCatFilter(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="All">All Categories</option>
                      <option value="Workshops">Workshops</option>
                      <option value="Seminars">Seminars</option>
                      <option value="Faculty Development Programmes">Faculty Development Programmes</option>
                      <option value="Corporate Interaction Sessions">Corporate Interaction Sessions</option>
                      <option value="Campus Activities">Campus Activities</option>
                    </select>
                    <select
                      value={eventTimeFilter}
                      onChange={(e) => setEventTimeFilter(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="All">All (Upcoming &amp; Past)</option>
                      <option value="Upcoming">Upcoming Events</option>
                      <option value="Past">Past Events</option>
                    </select>
                    <select
                      value={eventSort}
                      onChange={(e) => setEventSort(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="desc">Sort: Newest Date First</option>
                      <option value="asc">Sort: Oldest Date First</option>
                    </select>
                  </div>

                  {/* Table */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="py-3.5 px-4">Event</th>
                          <th className="py-3.5 px-4">Category</th>
                          <th className="py-3.5 px-4">Event Date</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4">Last Updated</th>
                          <th className="py-3.5 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredEvents.map((evt) => (
                          <tr key={evt.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={evt.main_image || '/images/hero-campus.jpg'}
                                  alt=""
                                  className="w-12 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                                />
                                <div>
                                  <div className="font-bold text-slate-900">{evt.title}</div>
                                  <div className="text-[11px] text-slate-500">{evt.institution}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-slate-700">{evt.category}</td>
                            <td className="py-3 px-4 font-medium text-slate-700">{evt.event_date}</td>
                            <td className="py-3 px-4">
                              <div className="flex flex-wrap gap-1">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  evt.time_status === 'Upcoming'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-600'
                                }`}>
                                  {evt.time_status}
                                </span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  evt.publish_status === 'Published'
                                    ? 'bg-[#EEF0FA] text-[#3E4095]'
                                    : 'bg-amber-50 text-amber-700'
                                }`}>
                                  {evt.publish_status}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-slate-500">
                              {new Date(evt.updated_at).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setViewingEvent(evt)}
                                  className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                                  title="View"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingEvent(evt)
                                    setEventModalOpen(true)
                                  }}
                                  className="p-1.5 rounded-lg text-[#3E4095] hover:bg-[#EEF0FA] cursor-pointer"
                                  title="Edit"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDelete({
                                      endpoint: `/api/admin/events/${evt.id}`,
                                      label: evt.title,
                                    })
                                  }
                                  className="p-1.5 rounded-lg text-[#DF292E] hover:bg-[#FDF2F2] cursor-pointer"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 3. CAREERS & RECRUITMENT */}
              {activeTab === 'careers' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-extrabold text-slate-900">Careers &amp; Recruitment Management</h1>
                      <p className="text-sm text-slate-600">
                        Manage faculty and staff vacancies. Expired deadlines automatically mark as Closed.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingVacancy(null)
                        setVacancyModalOpen(true)
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#DF292E] text-white text-xs font-bold hover:bg-[#B91C21] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Vacancy</span>
                    </button>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="py-3.5 px-4">Job Title</th>
                          <th className="py-3.5 px-4">Department</th>
                          <th className="py-3.5 px-4">Institution</th>
                          <th className="py-3.5 px-4">Type</th>
                          <th className="py-3.5 px-4">Vacancies</th>
                          <th className="py-3.5 px-4">Deadline</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {vacancies.map((v) => (
                          <tr key={v.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4 font-bold text-slate-900">{v.title}</td>
                            <td className="py-3 px-4 text-slate-700">{v.department}</td>
                            <td className="py-3 px-4 text-slate-600">{v.institution_key}</td>
                            <td className="py-3 px-4 text-slate-700">{v.employment_type}</td>
                            <td className="py-3 px-4 font-semibold text-slate-800">{v.vacancies_count}</td>
                            <td className="py-3 px-4 text-slate-600">{v.closing_date || 'Open'}</td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => toggleVacancyStatus(v)}
                                title="Click to toggle Published/Closed"
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                                  v.publish_status === 'Published'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : v.publish_status === 'Closed'
                                    ? 'bg-red-50 text-[#DF292E]'
                                    : 'bg-amber-50 text-amber-700'
                                }`}
                              >
                                {v.publish_status}
                              </button>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setViewingVacancy(v)}
                                  className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                                  title="View"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingVacancy(v)
                                    setVacancyModalOpen(true)
                                  }}
                                  className="p-1.5 rounded-lg text-[#3E4095] hover:bg-[#EEF0FA] cursor-pointer"
                                  title="Edit"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDelete({
                                      endpoint: `/api/admin/vacancies/${v.id}`,
                                      label: v.title,
                                    })
                                  }
                                  className="p-1.5 rounded-lg text-[#DF292E] hover:bg-[#FDF2F2] cursor-pointer"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 4. CORPORATE RELATIONS */}
              {activeTab === 'corporate' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-extrabold text-slate-900">Corporate Relations Management</h1>
                      <p className="text-sm text-slate-600">
                        Manage corporate partnerships, collaboration initiatives, and showcase cards.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCorp(null)
                        setCorpForm({
                          title: '',
                          partner_name: '',
                          category: 'Collaboration',
                          description: '',
                          details: '',
                          image: '/images/corporate-event.jpg',
                          publish_status: 'Published',
                        })
                        setCorpModalOpen(true)
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#DF292E] text-white text-xs font-bold hover:bg-[#B91C21] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Collaboration / Partner</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {partnerships.map((p) => (
                      <div key={p.id} className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm flex flex-col justify-between">
                        <div>
                          <div className="h-40 overflow-hidden bg-slate-100">
                            <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                          </div>
                          <div className="p-5">
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-[11px] font-bold text-[#3E4095] uppercase">{p.category}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                p.publish_status === 'Published' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                              }`}>
                                {p.publish_status}
                              </span>
                            </div>
                            <h3 className="text-base font-bold text-slate-900 mb-1.5">{p.title}</h3>
                            <p className="text-xs text-slate-600 line-clamp-3">{p.description}</p>
                          </div>
                        </div>
                        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCorp(p)
                              setCorpForm(p)
                              setCorpModalOpen(true)
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#3E4095] hover:bg-[#EEF0FA] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                endpoint: `/api/admin/partnerships/${p.id}`,
                                label: p.title,
                              })
                            }
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#DF292E] hover:bg-[#FDF2F2] cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. WEBSITE CONTENT */}
              {activeTab === 'content' && (
                <form onSubmit={saveWebsiteContent} className="space-y-6 max-w-4xl">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-extrabold text-slate-900">Website Content Management</h1>
                      <p className="text-sm text-slate-600">
                        Update predefined institutional text, contact details, and social media links safely.
                      </p>
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-[#DF292E] text-white text-xs font-bold hover:bg-[#B91C21] cursor-pointer"
                    >
                      Save &amp; Publish Content
                    </button>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
                    {contentItems.map((item) => (
                      <div key={item.key} className="border-b border-slate-100 pb-4 last:border-none last:pb-0">
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-bold text-slate-800">{item.label}</label>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#3E4095] bg-[#EEF0FA] px-2 py-0.5 rounded">
                            {item.section}
                          </span>
                        </div>
                        {item.value.length > 90 ? (
                          <textarea
                            rows={2}
                            value={item.value}
                            onChange={(e) =>
                              setContentItems((prev) =>
                                prev.map((c) => (c.key === item.key ? { ...c, value: e.target.value } : c))
                              )
                            }
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                          />
                        ) : (
                          <input
                            type="text"
                            value={item.value}
                            onChange={(e) =>
                              setContentItems((prev) =>
                                prev.map((c) => (c.key === item.key ? { ...c, value: e.target.value } : c))
                              )
                            }
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </form>
              )}

              {/* 6. CONTACT / ENQUIRIES */}
              {activeTab === 'enquiries' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-extrabold text-slate-900">Contact, Enquiries &amp; Applications</h1>
                      <p className="text-sm text-slate-600">
                        Review submissions from the Corporate Relations and Careers forms.
                      </p>
                    </div>
                    <a
                      href="/api/admin/enquiries/export/csv"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#3E4095] text-white text-xs font-bold hover:bg-[#2B2D6E]"
                    >
                      <Download className="w-4 h-4" />
                      <span>Export CSV</span>
                    </a>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={enquirySearch}
                        onChange={(e) => setEnquirySearch(e.target.value)}
                        placeholder="Search name, email, company..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                    <select
                      value={enquiryTypeFilter}
                      onChange={(e) => setEnquiryTypeFilter(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="All">All Types</option>
                      <option value="Corporate Enquiry">Corporate Enquiry</option>
                      <option value="Career Application">Career Application</option>
                    </select>
                    <select
                      value={enquiryStatusFilter}
                      onChange={(e) => setEnquiryStatusFilter(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="All">All Statuses</option>
                      <option value="New">New</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
                    {filteredEnquiries.length === 0 ? (
                      <div className="p-10 text-center text-sm text-slate-500">
                        No enquiries or applications match the current filters.
                      </div>
                    ) : (
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <th className="py-3.5 px-4">Name</th>
                            <th className="py-3.5 px-4">Type / Category</th>
                            <th className="py-3.5 px-4">Contact</th>
                            <th className="py-3.5 px-4">Submitted</th>
                            <th className="py-3.5 px-4">Status</th>
                            <th className="py-3.5 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {filteredEnquiries.map((q) => (
                            <tr key={q.id} className="hover:bg-slate-50/70">
                              <td className="py-3 px-4">
                                <div className="font-bold text-slate-900">{q.name}</div>
                                <div className="text-[11px] text-slate-500">{q.company_or_position}</div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-semibold text-[#3E4095]">{q.type}</div>
                                <div className="text-[11px] text-slate-500">{q.category}</div>
                              </td>
                              <td className="py-3 px-4">
                                <div>{q.email}</div>
                                <div className="text-[11px] text-slate-500">{q.phone}</div>
                              </td>
                              <td className="py-3 px-4 text-slate-500">
                                {new Date(q.created_at).toLocaleDateString()}
                              </td>
                              <td className="py-3 px-4">
                                <select
                                  value={q.status}
                                  onChange={(e) => updateEnquiryStatus(q.id, e.target.value)}
                                  className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                                >
                                  <option value="New">New</option>
                                  <option value="In Progress">In Progress</option>
                                  <option value="Resolved">Resolved</option>
                                </select>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => setViewingEnquiry(q)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[#3E4095] hover:bg-[#EEF0FA] font-semibold cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Details</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* 7. ADMIN SETTINGS */}
              {activeTab === 'settings' && (
                <div className="space-y-8 max-w-4xl">
                  <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Admin Settings</h1>
                    <p className="text-sm text-slate-600">
                      Manage your administrator password and authorized HR portal accounts.
                    </p>
                  </div>

                  {/* Change Password */}
                  <form onSubmit={handlePasswordChange} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                    <h2 className="text-base font-bold text-slate-900">Change Your Password</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
                        <input
                          type="password"
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">New Password (min 8 chars)</label>
                        <input
                          type="password"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-[#3E4095] text-white text-xs font-bold hover:bg-[#2B2D6E] cursor-pointer"
                    >
                      Update Password
                    </button>
                  </form>

                  {/* Admin Users */}
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#3E4095]" />
                      <h2 className="text-base font-bold text-slate-900">Authorized Administrators</h2>
                    </div>
                    <div className="divide-y divide-slate-100 text-xs">
                      {adminUsers.map((u) => (
                        <div key={u.id} className="py-2.5 flex items-center justify-between">
                          <div>
                            <div className="font-bold text-slate-900">{u.name}</div>
                            <div className="text-slate-500">{u.email} • @{u.username}</div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EEF0FA] text-[#3E4095] font-bold text-[10px]">
                            {u.role}
                          </span>
                        </div>
                      ))}
                    </div>

                    {user?.role === 'SUPER_ADMIN' && (
                      <form onSubmit={handleCreateAdmin} className="pt-4 border-t border-slate-200 space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                          Add New HR Administrator
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={newAdminForm.name}
                            onChange={(e) => setNewAdminForm({ ...newAdminForm, name: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                          />
                          <input
                            type="email"
                            placeholder="Email Address"
                            value={newAdminForm.email}
                            onChange={(e) => setNewAdminForm({ ...newAdminForm, email: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Username"
                            value={newAdminForm.username}
                            onChange={(e) => setNewAdminForm({ ...newAdminForm, username: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                          />
                          <input
                            type="password"
                            placeholder="Temporary Password (8+ chars)"
                            value={newAdminForm.password}
                            onChange={(e) => setNewAdminForm({ ...newAdminForm, password: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                          />
                        </div>
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-lg bg-[#DF292E] text-white text-xs font-bold hover:bg-[#B91C21] cursor-pointer"
                        >
                          Create Admin Account
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      <EventModal
        open={eventModalOpen}
        event={editingEvent}
        onClose={() => setEventModalOpen(false)}
        onSaved={() => {
          showToast('success', 'Event saved successfully.')
          fetchAll()
        }}
      />

      <VacancyModal
        open={vacancyModalOpen}
        vacancy={editingVacancy}
        onClose={() => setVacancyModalOpen(false)}
        onSaved={() => {
          showToast('success', 'Vacancy saved successfully.')
          fetchAll()
        }}
      />

      {/* Corporate Partnership Modal */}
      {corpModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={saveCorpPartnership}
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="px-6 py-4 bg-[#1E2052] text-white flex items-center justify-between">
              <h2 className="text-base font-bold">
                {editingCorp ? 'Edit Corporate Partnership' : 'Add Corporate Partnership'}
              </h2>
              <button type="button" onClick={() => setCorpModalOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={corpForm.title}
                  onChange={(e) => setCorpForm({ ...corpForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={corpForm.category}
                    onChange={(e) => setCorpForm({ ...corpForm, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={corpForm.publish_status}
                    onChange={(e) => setCorpForm({ ...corpForm, publish_status: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Published">Published</option>
                    <option value="Unpublished">Unpublished</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={corpForm.description}
                  onChange={(e) => setCorpForm({ ...corpForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 flex items-center justify-between gap-3">
                <img src={corpForm.image} alt="" className="w-16 h-12 rounded-lg object-cover border" />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image</span>
                  <input type="file" accept=".png,.jpg,.jpeg,.webp" onChange={handleCorpImageUpload} className="hidden" />
                </label>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCorpModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#DF292E] text-white text-xs font-bold cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* View Event Modal */}
      {viewingEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4" onClick={() => setViewingEvent(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <img src={viewingEvent.main_image || '/images/hero-campus.jpg'} alt="" className="w-full h-48 object-cover" />
            <div className="p-6 space-y-3">
              <div className="text-xs font-bold text-[#DF292E]">{viewingEvent.event_date} • {viewingEvent.category}</div>
              <h3 className="text-xl font-bold text-slate-900">{viewingEvent.title}</h3>
              <p className="text-sm text-slate-600">{viewingEvent.full_description || viewingEvent.short_description}</p>
              <div className="flex justify-end pt-2">
                <button type="button" onClick={() => setViewingEvent(null)} className="px-4 py-2 rounded-lg bg-[#3E4095] text-white text-xs font-bold cursor-pointer">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Vacancy Modal */}
      {viewingVacancy && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4" onClick={() => setViewingVacancy(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="text-xs font-bold text-[#3E4095]">{viewingVacancy.department} • {viewingVacancy.employment_type}</div>
            <h3 className="text-xl font-bold text-slate-900">{viewingVacancy.title}</h3>
            <p className="text-sm text-slate-600">{viewingVacancy.description}</p>
            <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg">
              <strong>Qualifications:</strong> {viewingVacancy.qualifications}
            </div>
            <div className="flex justify-end pt-2">
              <button type="button" onClick={() => setViewingVacancy(null)} className="px-4 py-2 rounded-lg bg-[#3E4095] text-white text-xs font-bold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* View Enquiry Modal */}
      {viewingEnquiry && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4" onClick={() => setViewingEnquiry(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="text-xs font-bold text-[#DF292E]">{viewingEnquiry.type} • {viewingEnquiry.status}</div>
            <h3 className="text-lg font-bold text-slate-900">{viewingEnquiry.name}</h3>
            <div className="text-xs text-slate-600 space-y-1">
              <div><strong>Email:</strong> {viewingEnquiry.email}</div>
              <div><strong>Phone:</strong> {viewingEnquiry.phone || 'N/A'}</div>
              <div><strong>Organisation / Position:</strong> {viewingEnquiry.company_or_position}</div>
              <div><strong>Institution:</strong> {viewingEnquiry.institution}</div>
            </div>
            {viewingEnquiry.message && (
              <div className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200">
                {viewingEnquiry.message}
              </div>
            )}
            {viewingEnquiry.resume_path && (
              <a
                href={`/api/admin/files/resumes/${viewingEnquiry.resume_path}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#EEF0FA] text-[#3E4095] text-xs font-bold hover:bg-[#3E4095] hover:text-white transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Download Candidate Resume</span>
              </a>
            )}
            <div className="flex justify-end pt-2">
              <button type="button" onClick={() => setViewingEnquiry(null)} className="px-4 py-2 rounded-lg bg-[#3E4095] text-white text-xs font-bold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Confirm Deletion</h3>
            <p className="text-sm text-slate-600">
              Are you sure you want to permanently delete <strong>{confirmDelete.label}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-lg bg-[#DF292E] text-white text-xs font-bold hover:bg-[#B91C21] cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
