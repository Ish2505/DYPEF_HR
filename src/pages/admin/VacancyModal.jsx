import { useState, useEffect } from 'react'
import { FileText, Loader2, Trash2, Upload, X } from 'lucide-react'

const JOB_CATEGORIES = [
  'Teaching / Faculty Positions',
  'Administrative Staff',
  'Technical Staff',
  'Non-Teaching Staff',
  'Management and Support Roles',
]

const EMPLOYMENT_TYPES = ['Full-Time', 'Part-Time', 'Contract']

const INSTITUTIONS = [
  'Dr. D. Y. Patil College of Engineering & Innovation (DYPCOEI)',
  'Dr. D. Y. Patil Institute of Management and Entrepreneur Development (DYPIMED)',
  'D. Y. Patil Educational Federation (DYPCOEI & DYPIMED)',
]

const INITIAL_STATE = {
  title: '',
  department: '',
  institution: 'D. Y. Patil Educational Federation (DYPCOEI & DYPIMED)',
  category: 'Teaching / Faculty Positions',
  employment_type: 'Full-Time',
  vacancies_count: 1,
  location: 'Varale, Talegaon Dabhade, Pune',
  description: '',
  responsibilities: '',
  qualifications: '',
  experience_required: '',
  skills_required: '',
  salary_scale: '',
  opening_date: '',
  closing_date: '',
  instructions: '',
  notification_pdf: '',
  publish_status: 'Published',
}

export default function VacancyModal({ open, vacancy, onClose, onSaved }) {
  const [form, setForm] = useState(INITIAL_STATE)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (vacancy) {
      setForm({
        title: vacancy.title || '',
        department: vacancy.department || '',
        institution: vacancy.institution || INSTITUTIONS[2],
        category: vacancy.category || JOB_CATEGORIES[0],
        employment_type: vacancy.employment_type || 'Full-Time',
        vacancies_count: vacancy.vacancies_count || 1,
        location: vacancy.location || 'Varale, Talegaon Dabhade, Pune',
        description: vacancy.description || '',
        responsibilities: vacancy.responsibilities || '',
        qualifications: vacancy.qualifications || '',
        experience_required: vacancy.experience_required || '',
        skills_required: vacancy.skills_required || '',
        salary_scale: vacancy.salary_scale || '',
        opening_date: vacancy.opening_date || '',
        closing_date: vacancy.closing_date || '',
        instructions: vacancy.instructions || '',
        notification_pdf: vacancy.notification_pdf || '',
        publish_status: vacancy.publish_status || 'Published',
      })
    } else {
      setForm(INITIAL_STATE)
    }
    setError('')
  }, [vacancy, open])

  if (!open) return null

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.type !== 'application/pdf') {
      setError('Notification file must be a PDF.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('PDF exceeds maximum size of 10 MB.')
      return
    }
    setError('')
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        credentials: 'include',
        body: fd,
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Upload failed.')
      setForm((p) => ({ ...p, notification_pdf: data.url }))
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (targetStatus) => {
    setError('')
    if (!form.title.trim() || !form.department.trim() || !form.description.trim() || !form.qualifications.trim()) {
      setError('Job Title, Department, Description, and Required Qualifications are required.')
      return
    }
    setSaving(true)
    try {
      const url = vacancy ? `/api/admin/vacancies/${vacancy.id}` : '/api/admin/vacancies'
      const method = vacancy ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...form, publish_status: targetStatus }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to save vacancy.')
      onSaved(data.vacancy)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-[#1E2052] text-white flex items-center justify-between shrink-0">
          <h2 className="text-lg font-bold">
            {vacancy ? 'Edit Vacancy' : 'Add New Vacancy'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {error && (
            <div className="p-3 rounded-lg bg-[#FDF2F2] border border-[#DF292E]/30 text-xs text-[#B91C21]">
              {error}
            </div>
          )}

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#3E4095] mb-3">
              Job Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department *</label>
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Institution</label>
                <select
                  value={form.institution}
                  onChange={(e) => setForm({ ...form, institution: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                >
                  {INSTITUTIONS.map((i) => (
                    <option key={i} value={i}>{i}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                >
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Employment Type</label>
                <select
                  value={form.employment_type}
                  onChange={(e) => setForm({ ...form, employment_type: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                >
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Number of Vacancies</label>
                <input
                  type="number"
                  min="1"
                  value={form.vacancies_count}
                  onChange={(e) => setForm({ ...form, vacancies_count: Number(e.target.value) || 1 })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Description *</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Roles &amp; Responsibilities</label>
                <textarea
                  rows={2}
                  value={form.responsibilities}
                  onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Required Qualifications *</label>
                <input
                  type="text"
                  value={form.qualifications}
                  onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Experience Required</label>
                <input
                  type="text"
                  value={form.experience_required}
                  onChange={(e) => setForm({ ...form, experience_required: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Salary / Pay Scale (Optional)</label>
                <input
                  type="text"
                  value={form.salary_scale}
                  onChange={(e) => setForm({ ...form, salary_scale: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Skills Required</label>
                <input
                  type="text"
                  value={form.skills_required}
                  onChange={(e) => setForm({ ...form, skills_required: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#3E4095] mb-3">
              Application Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Opening Date</label>
                <input
                  type="date"
                  value={form.opening_date}
                  onChange={(e) => setForm({ ...form, opening_date: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Closing Date (Auto-closes after deadline)</label>
                <input
                  type="date"
                  value={form.closing_date}
                  onChange={(e) => setForm({ ...form, closing_date: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Application Instructions</label>
                <textarea
                  rows={2}
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
              <div className="sm:col-span-2 border border-slate-200 rounded-xl p-4 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#3E4095]" />
                  {form.notification_pdf ? (
                    <a
                      href={form.notification_pdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#3E4095] underline"
                    >
                      Job Advertisement PDF Uploaded
                    </a>
                  ) : (
                    <span className="text-xs text-slate-600">Job Advertisement / Notification PDF (Optional)</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {form.notification_pdf && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, notification_pdf: '' })}
                      className="p-1.5 text-[#DF292E] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:border-[#3E4095] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{form.notification_pdf ? 'Replace PDF' : 'Upload PDF'}</span>
                    <input type="file" accept=".pdf" onChange={handlePdfUpload} className="hidden" />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            {uploading && (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#3E4095]" />
                <span>Uploading PDF...</span>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => handleSave('Draft')}
              className="px-4 py-2 rounded-lg bg-slate-700 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => handleSave('Closed')}
              className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 disabled:opacity-60 cursor-pointer"
            >
              Mark Closed
            </button>
            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => handleSave('Published')}
              className="px-5 py-2 rounded-lg bg-[#DF292E] text-white text-xs font-bold hover:bg-[#B91C21] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Publish Vacancy'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
