import { useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Send,
} from 'lucide-react'
import { FadeInUp, SectionHeader } from '../components/MotionPrimitives'
import { COLLABORATION_OPPORTUNITIES } from '../data/siteData'
import { buildMailtoFallback, HR_EMAIL, submitToHR } from '../utils/formSubmission'
import { usePublicResource } from '../utils/usePublicData'

const INITIAL_FORM = {
  companyName: '',
  contactPerson: '',
  designation: '',
  officialEmail: '',
  phoneNumber: '',
  areaOfInterest: '',
  institutionOfInterest: '',
  message: '',
}

export default function CorporateRelationsPage() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [livePartnerships] = usePublicResource(
    '/api/public/partnerships',
    'partnerships',
    COLLABORATION_OPPORTUNITIES
  )

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (submitError) setSubmitError('')
  }

  const validate = () => {
    const next = {}
    if (!form.companyName.trim()) next.companyName = 'Company or organisation name is required.'
    if (!form.contactPerson.trim()) next.contactPerson = 'Contact person name is required.'
    if (!form.designation.trim()) next.designation = 'Designation is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.officialEmail)) {
      next.officialEmail = 'Please enter a valid official email address.'
    }
    if (!/^[+\d\s()-]{7,18}$/.test(form.phoneNumber.trim())) {
      next.phoneNumber = 'Please enter a valid contact phone number.'
    }
    if (!form.areaOfInterest) next.areaOfInterest = 'Please select an area of interest.'
    if (!form.institutionOfInterest) {
      next.institutionOfInterest = 'Please select an institution of interest.'
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please provide a brief message (at least 10 characters).'
    }
    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setSubmitting(true)
    setSubmitError('')

    try {
      const dbRes = await fetch('/api/public/corporate-enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!dbRes.ok) {
        const errData = await dbRes.json().catch(() => ({}))
        throw new Error(errData.error || 'Failed to submit enquiry.')
      }

      submitToHR({
        subject: `Corporate Enquiry: ${form.areaOfInterest} — ${form.companyName}`,
        fields: {
          'Company / Organisation': form.companyName,
          'Contact Person': form.contactPerson,
          Designation: form.designation,
          'Official Email': form.officialEmail,
          'Phone Number': form.phoneNumber,
          'Area of Interest': form.areaOfInterest,
          'Institution of Interest': form.institutionOfInterest,
          Message: form.message,
        },
      }).catch(() => {})

      setSubmitted(true)
    } catch (err) {
      setSubmitError(
        err.message ||
          `We could not automatically deliver your enquiry right now. Please send it directly to ${HR_EMAIL}.`
      )
    } finally {
      setSubmitting(false)
    }
  }

  const selectOpportunity = (title) => {
    setForm((prev) => ({ ...prev, areaOfInterest: title }))
    document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth' })
  }

  const mailtoHref = buildMailtoFallback(
    `Corporate Enquiry: ${form.areaOfInterest || 'Partnership'} — ${form.companyName}`,
    {
      'Company / Organisation': form.companyName,
      'Contact Person': form.contactPerson,
      Designation: form.designation,
      'Official Email': form.officialEmail,
      'Phone Number': form.phoneNumber,
      'Area of Interest': form.areaOfInterest,
      'Institution of Interest': form.institutionOfInterest,
      Message: form.message,
    }
  )

  return (
    <div className="bg-white">
      {/* Page Hero Banner */}
      <section className="relative bg-[#1E2052] text-white py-20 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: "url('/images/corporate-event.jpg')" }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-white/15 border border-white/25 mb-4">
            <Award className="w-3.5 h-3.5 text-[#DF292E]" />
            Corporate Relations &amp; Industry Partnerships
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-3xl leading-tight">
            Partner With D. Y. Patil Educational Federation
          </h1>
          <p className="mt-5 text-lg text-slate-200 max-w-2xl leading-relaxed">
            Connect with emerging engineering and management talent, collaborate on research and
            training, and build enduring industry–academia partnerships across DYPCOEI and DYPIMED.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#enquiry"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#DF292E] text-white font-bold text-sm hover:bg-[#B91C21] transition-colors duration-250"
            >
              <span>Submit Corporate Enquiry</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#opportunities"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white/10 border border-white/30 text-white font-semibold text-sm hover:bg-white/20 transition-colors duration-250"
            >
              <span>Explore Collaboration Models</span>
            </a>
          </div>
        </div>
      </section>

      {/* Collaboration Opportunities (6 blocks with professional images) */}
      <section id="opportunities" className="py-20 bg-slate-50 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="How We Collaborate"
            title="Collaboration Opportunities"
            description="Structured engagement avenues designed for corporate recruiters, technology leaders, and institutional partners."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {livePartnerships.map((item, idx) => (
              <FadeInUp key={item.title} delay={idx * 0.05}>
                <div className="h-full bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg hover:border-[#3E4095]/40 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="h-44 overflow-hidden bg-slate-100">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-6 pb-0">
                      <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-5">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6">
                    <button
                      type="button"
                      onClick={() => selectOpportunity(item.title)}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#3E4095] hover:text-[#DF292E] transition-colors cursor-pointer w-fit"
                    >
                      <span>Enquire about this</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </FadeInUp>
            ))}
          </div>
        </div>
      </section>

      {/* Corporate Enquiry Form */}
      <section id="enquiry" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Connect With Us"
            title="Corporate Enquiry Form"
            description={`Share your organisation's recruitment or partnership goals directly with our HR & Corporate Relations team at ${HR_EMAIL}.`}
          />

          <FadeInUp>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6 sm:p-10">
              {submitted ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">
                    Corporate Enquiry Sent
                  </h3>
                  <p className="text-slate-600 max-w-lg mx-auto text-sm leading-relaxed">
                    Thank you, <span className="font-semibold text-slate-900">{form.contactPerson}</span>{' '}
                    ({form.companyName}). Your enquiry regarding{' '}
                    <span className="font-semibold text-[#3E4095]">{form.areaOfInterest}</span> for{' '}
                    <span className="font-semibold text-[#3E4095]">{form.institutionOfInterest}</span>{' '}
                    has been submitted to{' '}
                    <span className="font-semibold text-[#3E4095]">{HR_EMAIL}</span>.
                  </p>
                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setForm(INITIAL_FORM)
                        setSubmitted(false)
                      }}
                      className="px-6 py-2.5 rounded-lg bg-[#3E4095] text-white font-semibold text-sm hover:bg-[#2B2D6E] transition-colors cursor-pointer"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  {submitError && (
                    <div className="p-4 rounded-xl bg-[#FDF2F2] border border-[#DF292E]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 text-sm text-[#B91C21]">
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                        <span>{submitError}</span>
                      </div>
                      <a
                        href={mailtoHref}
                        className="px-4 py-2 rounded-lg bg-[#DF292E] text-white text-xs font-bold whitespace-nowrap hover:bg-[#B91C21] transition-colors text-center"
                      >
                        Email {HR_EMAIL}
                      </a>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Company / Organisation Name *
                      </label>
                      <input
                        type="text"
                        name="companyName"
                        value={form.companyName}
                        onChange={handleChange}
                        placeholder="e.g., Acme Technologies Pvt. Ltd."
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095] focus:border-[#3E4095]"
                      />
                      {errors.companyName && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.companyName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Contact Person *
                      </label>
                      <input
                        type="text"
                        name="contactPerson"
                        value={form.contactPerson}
                        onChange={handleChange}
                        placeholder="Full Name"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095] focus:border-[#3E4095]"
                      />
                      {errors.contactPerson && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.contactPerson}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Designation *
                      </label>
                      <input
                        type="text"
                        name="designation"
                        value={form.designation}
                        onChange={handleChange}
                        placeholder="e.g., Campus Recruitment Lead / HR Manager"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095] focus:border-[#3E4095]"
                      />
                      {errors.designation && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.designation}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Official Email *
                      </label>
                      <input
                        type="email"
                        name="officialEmail"
                        value={form.officialEmail}
                        onChange={handleChange}
                        placeholder="name@company.com"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095] focus:border-[#3E4095]"
                      />
                      {errors.officialEmail && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.officialEmail}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="phoneNumber"
                        value={form.phoneNumber}
                        onChange={handleChange}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095] focus:border-[#3E4095]"
                      />
                      {errors.phoneNumber && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.phoneNumber}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Area of Interest *
                      </label>
                      <select
                        name="areaOfInterest"
                        value={form.areaOfInterest}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3E4095] focus:border-[#3E4095]"
                      >
                        <option value="">Select Area of Interest</option>
                        {livePartnerships.map((op) => (
                          <option key={op.title} value={op.title}>
                            {op.title}
                          </option>
                        ))}
                      </select>
                      {errors.areaOfInterest && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.areaOfInterest}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Institution of Interest *
                    </label>
                    <select
                      name="institutionOfInterest"
                      value={form.institutionOfInterest}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3E4095] focus:border-[#3E4095]"
                    >
                      <option value="">Select Institution</option>
                      <option value="Dr. D. Y. Patil College of Engineering & Innovation (DYPCOEI)">
                        Dr. D. Y. Patil College of Engineering &amp; Innovation (DYPCOEI)
                      </option>
                      <option value="Dr. D. Y. Patil Institute of Management and Entrepreneur Development (DYPIMED)">
                        Dr. D. Y. Patil Institute of Management and Entrepreneur Development (DYPIMED)
                      </option>
                      <option value="Both Institutions (DYPCOEI & DYPIMED)">
                        Both Institutions (DYPCOEI &amp; DYPIMED)
                      </option>
                    </select>
                    {errors.institutionOfInterest && (
                      <p className="mt-1 text-xs text-[#DF292E]">{errors.institutionOfInterest}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Message *
                    </label>
                    <textarea
                      name="message"
                      rows={4}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Briefly describe your proposed collaboration, hiring timeline, or session requirements..."
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095] focus:border-[#3E4095]"
                    />
                    {errors.message && (
                      <p className="mt-1 text-xs text-[#DF292E]">{errors.message}</p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <span className="text-xs text-slate-500 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#3E4095]" />
                      Delivered to {HR_EMAIL}
                    </span>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-[#DF292E] text-white font-bold text-sm shadow-md hover:bg-[#B91C21] disabled:opacity-60 transition-colors duration-250 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Submitting...' : 'Submit Corporate Enquiry'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </FadeInUp>
        </div>
      </section>
    </div>
  )
}
