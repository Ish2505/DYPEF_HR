import { useState, useEffect } from 'react'
import { FileText, Image as ImageIcon, Loader2, Trash2, Upload, X } from 'lucide-react'

const EVENT_CATEGORIES = [
  'Workshops',
  'Seminars',
  'Faculty Development Programmes',
  'Corporate Interaction Sessions',
  'Campus Activities',
]

const INSTITUTIONS = [
  'D. Y. Patil Educational Federation',
  'Dr. D. Y. Patil College of Engineering & Innovation',
  'Dr. D. Y. Patil Institute of Management and Entrepreneur Development',
]

const INITIAL_STATE = {
  title: '',
  short_description: '',
  full_description: '',
  category: 'Workshops',
  event_date: '',
  end_date: '',
  start_time: '',
  end_time: '',
  venue: '',
  organizing_department: '',
  institution: 'D. Y. Patil Educational Federation',
  main_image: '',
  gallery_images: [],
  poster_pdf: '',
  highlightsText: '',
  publish_status: 'Published',
}

export default function EventModal({ open, event, onClose, onSaved }) {
  const [form, setForm] = useState(INITIAL_STATE)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (event) {
      setForm({
        title: event.title || '',
        short_description: event.short_description || '',
        full_description: event.full_description || '',
        category: event.category || 'Workshops',
        event_date: event.event_date || '',
        end_date: event.end_date || '',
        start_time: event.start_time || '',
        end_time: event.end_time || '',
        venue: event.venue || '',
        organizing_department: event.organizing_department || '',
        institution: event.institution || 'D. Y. Patil Educational Federation',
        main_image: event.main_image || '',
        gallery_images: Array.isArray(event.gallery_images) ? event.gallery_images : [],
        poster_pdf: event.poster_pdf || '',
        highlightsText: Array.isArray(event.highlights) ? event.highlights.join('\n') : '',
        publish_status: event.publish_status || 'Published',
      })
    } else {
      setForm(INITIAL_STATE)
    }
    setError('')
  }, [event, open])

  if (!open) return null

  const uploadFile = async (file, maxBytes, allowedTypes) => {
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Invalid file format.')
    }
    if (file.size > maxBytes) {
      throw new Error(`File exceeds maximum size of ${Math.round(maxBytes / (1024 * 1024))} MB.`)
    }
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      credentials: 'include',
      body: fd,
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || 'Upload failed.')
    return data.url
  }

  const handleMainImage = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const url = await uploadFile(file, 5 * 1024 * 1024, ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'])
      setForm((p) => ({ ...p, main_image: url }))
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setError('')
    setUploading(true)
    try {
      const urls = []
      for (const f of files) {
        const u = await uploadFile(f, 5 * 1024 * 1024, ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'])
        urls.push(u)
      }
      setForm((p) => ({ ...p, gallery_images: [...p.gallery_images, ...urls] }))
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const url = await uploadFile(file, 10 * 1024 * 1024, ['application/pdf'])
      setForm((p) => ({ ...p, poster_pdf: url }))
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (targetStatus) => {
    setError('')
    if (!form.title.trim() || !form.short_description.trim() || !form.event_date) {
      setError('Event Title, Short Description, and Event Date are required.')
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...form,
        publish_status: targetStatus,
        highlights: form.highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      }
      const url = event ? `/api/admin/events/${event.id}` : '/api/admin/events'
      const method = event ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to save event.')
      onSaved(data.event)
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
            {event ? 'Edit Event' : 'Add New Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            aria-label="Close modal"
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

          {/* Basic Information */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#3E4095] mb-3">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                >
                  {EVENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Institution
                </label>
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Date *
                </label>
                <input
                  type="date"
                  value={form.event_date}
                  onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  End Date (Optional, multi-day)
                </label>
                <input
                  type="date"
                  value={form.end_date}
                  onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Start Time (Optional)
                </label>
                <input
                  type="time"
                  value={form.start_time}
                  onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  End Time (Optional)
                </label>
                <input
                  type="time"
                  value={form.end_time}
                  onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Venue (Optional)
                </label>
                <input
                  type="text"
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  placeholder="e.g., Central Auditorium"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Organizing Department (Optional)
                </label>
                <input
                  type="text"
                  value={form.organizing_department}
                  onChange={(e) => setForm({ ...form, organizing_department: e.target.value })}
                  placeholder="e.g., HR & Corporate Relations"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Short Description *
                </label>
                <textarea
                  rows={2}
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Description (Optional)
                </label>
                <textarea
                  rows={3}
                  value={form.full_description}
                  onChange={(e) => setForm({ ...form, full_description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Key Highlights (One per line)
                </label>
                <textarea
                  rows={2}
                  value={form.highlightsText}
                  onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                  placeholder="Keynote session&#10;Industry panel discussion"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                />
              </div>
            </div>
          </div>

          {/* Media Upload */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#3E4095] mb-3">
              Media Upload (Images: PNG/JPG/JPEG/WEBP max 5 MB • PDF max 10 MB)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Main Image */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
                <div className="text-xs font-semibold text-slate-700 mb-2">Main Event Image</div>
                {form.main_image ? (
                  <div className="relative rounded-lg overflow-hidden h-32 mb-2 border border-slate-200">
                    <img src={form.main_image} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, main_image: '' })}
                      className="absolute top-2 right-2 p-1 rounded-md bg-white/90 text-[#DF292E] shadow cursor-pointer"
                      title="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="h-32 rounded-lg border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 mb-2">
                    <ImageIcon className="w-6 h-6 mb-1" />
                    <span className="text-[11px]">No image selected</span>
                  </div>
                )}
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:border-[#3E4095] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{form.main_image ? 'Replace Image' : 'Upload Image'}</span>
                  <input type="file" accept=".png,.jpg,.jpeg,.webp" onChange={handleMainImage} className="hidden" />
                </label>
              </div>

              {/* Poster PDF */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-700 mb-2">
                    Event Poster / Brochure (PDF, Optional)
                  </div>
                  {form.poster_pdf ? (
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 mb-2">
                      <a
                        href={form.poster_pdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-xs font-semibold text-[#3E4095] truncate"
                      >
                        <FileText className="w-4 h-4 shrink-0" />
                        <span className="truncate">View Uploaded PDF</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, poster_pdf: '' })}
                        className="text-[#DF292E] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 mb-3">No PDF attached.</p>
                  )}
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:border-[#3E4095] cursor-pointer w-fit">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{form.poster_pdf ? 'Replace PDF' : 'Upload PDF'}</span>
                  <input type="file" accept=".pdf" onChange={handlePdfUpload} className="hidden" />
                </label>
              </div>
            </div>

            {/* Gallery Images */}
            <div className="mt-4 border border-slate-200 rounded-xl p-4 bg-slate-50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700">
                  Additional Event Photographs (Optional)
                </span>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:border-[#3E4095] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Add Photos</span>
                  <input
                    type="file"
                    multiple
                    accept=".png,.jpg,.jpeg,.webp"
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {form.gallery_images.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.gallery_images.map((url, idx) => (
                    <div key={url + idx} className="relative w-20 h-16 rounded-lg overflow-hidden border border-slate-200">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            gallery_images: p.gallery_images.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute top-1 right-1 p-0.5 rounded bg-white/90 text-[#DF292E] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            {uploading && (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#3E4095]" />
                <span>Uploading file...</span>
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
            {event?.publish_status === 'Published' && (
              <button
                type="button"
                disabled={saving || uploading}
                onClick={() => handleSave('Unpublished')}
                className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 disabled:opacity-60 cursor-pointer"
              >
                Unpublish
              </button>
            )}
            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => handleSave('Published')}
              className="px-5 py-2 rounded-lg bg-[#DF292E] text-white text-xs font-bold hover:bg-[#B91C21] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Publish Event'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
