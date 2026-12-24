import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  Filter,
  GraduationCap,
  Upload,
} from 'lucide-react'
import { FadeInUp, SectionHeader } from '../components/MotionPrimitives'
import { JOB_VACANCIES } from '../data/siteData'
import { buildMailtoFallback, HR_EMAIL, submitToHR } from '../utils/formSubmission'
import { usePublicResource } from '../utils/usePublicData'

const CATEGORIES = [
  'All Categories',
  'Teaching / Faculty Positions',
  'Administrative Staff',
  'Technical Staff',
  'Non-Teaching Staff',
  'Management and Support Roles',
]

const INSTITUTIONS_FILTER = ['All Institutions', 'DYPCOEI', 'DYPIMED', 'Federation']
const TYPES_FILTER = ['All Types', 'Full-Time', 'Contract / Full-Time']

const INITIAL_APP = {
  fullName: '',
  email: '',
  phone: '',
  position: '',
  institution: '',
  qualification: '',
  experience: '',
  coverLetter: '',
  consent: false,
}

export default function CareersPage() {
  const [searchParams] = useSearchParams()
  const [institutionFilter, setInstitutionFilter] = useState('All Institutions')
  const [categoryFilter, setCategoryFilter] = useState('All Categories')
  const [typeFilter, setTypeFilter] = useState('All Types')

  const [form, setForm] = useState(INITIAL_APP)
  const [resumeFile, setResumeFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [liveVacancies] = usePublicResource('/api/public/vacancies', 'vacancies', JOB_VACANCIES)

  useEffect(() => {
    const cat = searchParams.get('category')
    if (cat && CATEGORIES.includes(cat)) {
      setCategoryFilter(cat)
    }
  }, [searchParams])

  const filteredJobs = liveVacancies.filter((job) => {
    const matchInst =
      institutionFilter === 'All Institutions' || job.institutionKey === institutionFilter
    const matchCat = categoryFilter === 'All Categories' || job.category === categoryFilter
    const matchType = typeFilter === 'All Types' || job.employmentType === typeFilter
    return matchInst && matchCat && matchType
  })

  const handleApplyForJob = (job) => {
    setForm((prev) => ({
      ...prev,
      position: job.title,
      institution: job.institution,
    }))
    setSubmitted(false)
    setSubmitError('')
    document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (submitError) setSubmitError('')
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null
    setResumeFile(file)
    if (errors.resume) {
      setErrors((prev) => ({ ...prev, resume: '' }))
    }
  }

  const validate = () => {
    const next = {}
    if (!form.fullName.trim()) next.fullName = 'Full name is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Please enter a valid email address.'
    }
    if (!/^[+\d\s()-]{7,18}$/.test(form.phone.trim())) {
      next.phone = 'Please enter a valid phone number.'
    }
    if (!form.position.trim()) next.position = 'Please specify the position applying for.'
    if (!form.institution) next.institution = 'Please select a preferred institution.'
    if (!form.qualification.trim()) next.qualification = 'Highest qualification is required.'
    if (form.experience === '' || Number(form.experience) < 0) {
      next.experience = 'Please enter valid years of experience.'
    }
    if (!resumeFile) next.resume = 'Please select a resume file (PDF, DOC, or DOCX).'
    if (!form.consent) {
      next.consent = 'Please confirm the declaration checkbox before submitting.'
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
      const fd = new FormData()
      fd.append('fullName', form.fullName)
      fd.append('email', form.email)
      fd.append('phone', form.phone)
      fd.append('position', form.position)
      fd.append('institution', form.institution)
      fd.append('qualification', form.qualification)
      fd.append('experience', form.experience)
      fd.append('coverLetter', form.coverLetter)
      if (resumeFile) fd.append('resume', resumeFile)

      const dbRes = await fetch('/api/public/career-application', {
        method: 'POST',
        body: fd,
      })
      if (!dbRes.ok) {
        const errData = await dbRes.json().catch(() => ({}))
        throw new Error(errData.error || 'Failed to save application.')
      }

      // Also notify hr@dypatilef.com (best-effort alongside database persistence)
      submitToHR({
        subject: `Career Application: ${form.position} — ${form.fullName}`,
        fields: {
          'Full Name': form.fullName,
          'Email Address': form.email,
          'Phone Number': form.phone,
          'Position Applying For': form.position,
          'Preferred Institution': form.institution,
          'Highest Qualification': form.qualification,
          'Years of Experience': form.experience,
          'Resume File': resumeFile?.name || 'Attached',
          'Cover Letter / Additional Information': form.coverLetter,
        },
        file: resumeFile,
      }).catch(() => {})

      setSubmitted(true)
    } catch (err) {
      setSubmitError(
        err.message ||
          `We could not automatically deliver your application right now. Please email your resume directly to ${HR_EMAIL}.`
      )
    } finally {
      setSubmitting(false)
    }
  }

  const mailtoHref = buildMailtoFallback(
    `Career Application: ${form.position || 'Open Position'} — ${form.fullName}`,
    {
      'Full Name': form.fullName,
      'Email Address': form.email,
      'Phone Number': form.phone,
      'Position Applying For': form.position,
      'Preferred Institution': form.institution,
      'Highest Qualification': form.qualification,
      'Years of Experience': form.experience,
      'Cover Letter': form.coverLetter,
    }
  )

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="relative bg-[#1E2052] text-white py-20 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: "url('/images/hr-collaboration.jpg')" }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-white/15 border border-white/25 mb-4">
            <Briefcase className="w-3.5 h-3.5 text-[#DF292E]" />
            Careers &amp; Recruitment
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-3xl leading-tight">
            Explore Career Opportunities
          </h1>
          <p className="mt-5 text-lg text-slate-200 max-w-2xl leading-relaxed">
            Join Dr. D. Y. Patil Educational Federation across DYPCOEI and DYPIMED. Discover
            academic, technical, administrative, and leadership roles.
          </p>
        </div>
      </section>

      {/* Vacancies Listing & Filters */}
      <section className="py-16 bg-slate-50 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Current Openings
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Explore faculty, technical, administrative, and management roles across our institutions.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 bg-white px-3.5 py-2 rounded-lg border border-slate-200">
              <Filter className="w-4 h-4 text-[#3E4095]" />
              <span>Showing {filteredJobs.length} of {liveVacancies.length} open positions</span>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Institution
              </label>
              <select
                value={institutionFilter}
                onChange={(e) => setInstitutionFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
              >
                {INSTITUTIONS_FILTER.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Job Category
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
              >
                {CATEGORIES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Employment Type
              </label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
              >
                {TYPES_FILTER.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Job Cards */}
          {filteredJobs.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
              <p className="text-slate-600 mb-4">No vacancies match the selected filters.</p>
              <button
                type="button"
                onClick={() => {
                  setInstitutionFilter('All Institutions')
                  setCategoryFilter('All Categories')
                  setTypeFilter('All Types')
                }}
                className="px-5 py-2.5 rounded-lg bg-[#3E4095] text-white text-sm font-semibold hover:bg-[#2B2D6E] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredJobs.map((job, idx) => (
                <FadeInUp key={job.id} delay={idx * 0.04}>
                  <div className="h-full bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-lg hover:border-[#3E4095]/40 transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#EEF0FA] text-[#3E4095]">
                          {job.category}
                        </span>
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                          {job.employmentType}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-1">{job.title}</h3>
                      <div className="text-xs font-semibold text-[#DF292E] mb-3">
                        {job.department} • {job.institution}
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed mb-4">
                        {job.description}
                      </p>
                      <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 mb-5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-1">
                          <GraduationCap className="w-4 h-4 text-[#3E4095]" />
                          <span>Eligibility Summary</span>
                        </div>
                        <p className="text-xs text-slate-600">{job.eligibility}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-[11px] font-medium text-slate-500">
                        {job.employmentType} Position
                      </span>
                      <button
                        type="button"
                        onClick={() => handleApplyForJob(job)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#DF292E] text-white text-sm font-bold hover:bg-[#B91C21] transition-colors duration-250 cursor-pointer"
                      >
                        <span>Apply Now</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </FadeInUp>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recruitment Application Form */}
      <section id="apply" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Candidate Portal"
            title="Submit Your Application"
            description={`Complete the application form below to submit your profile directly to our HR department at ${HR_EMAIL}.`}
          />

          <FadeInUp>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6 sm:p-10">
              {submitted ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">
                    Application Submitted Successfully
                  </h3>
                  <p className="text-slate-600 max-w-lg mx-auto text-sm leading-relaxed">
                    Thank you, <span className="font-semibold text-slate-900">{form.fullName}</span>.
                    Your application for{' '}
                    <span className="font-semibold text-[#3E4095]">{form.position}</span> at{' '}
                    <span className="font-semibold text-[#3E4095]">{form.institution}</span>{' '}
                    (Resume: {resumeFile?.name}) has been sent to{' '}
                    <span className="font-semibold text-[#3E4095]">{HR_EMAIL}</span>.
                  </p>
                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setForm(INITIAL_APP)
                        setResumeFile(null)
                        setSubmitted(false)
                      }}
                      className="px-6 py-2.5 rounded-lg bg-[#3E4095] text-white font-semibold text-sm hover:bg-[#2B2D6E] transition-colors cursor-pointer"
                    >
                      Submit Another Application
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
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                        placeholder="Dr. / Prof. / Mr. / Ms. Full Name"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="candidate@example.com"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Position Applying For *
                      </label>
                      <input
                        type="text"
                        name="position"
                        value={form.position}
                        onChange={handleChange}
                        placeholder="e.g., Assistant Professor — Computer Engineering"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                      />
                      {errors.position && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.position}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Preferred Institution *
                      </label>
                      <select
                        name="institution"
                        value={form.institution}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                      >
                        <option value="">Select Institution</option>
                        <option value="Dr. D. Y. Patil College of Engineering & Innovation (DYPCOEI)">
                          Dr. D. Y. Patil College of Engineering &amp; Innovation (DYPCOEI)
                        </option>
                        <option value="Dr. D. Y. Patil Institute of Management and Entrepreneur Development (DYPIMED)">
                          Dr. D. Y. Patil Institute of Management and Entrepreneur Development (DYPIMED)
                        </option>
                        <option value="D. Y. Patil Educational Federation (DYPCOEI & DYPIMED)">
                          D. Y. Patil Educational Federation (DYPCOEI &amp; DYPIMED)
                        </option>
                      </select>
                      {errors.institution && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.institution}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Highest Qualification *
                      </label>
                      <input
                        type="text"
                        name="qualification"
                        value={form.qualification}
                        onChange={handleChange}
                        placeholder="e.g., Ph.D. / M.E. / MBA / B.E."
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                      />
                      {errors.qualification && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.qualification}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Years of Experience *
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        name="experience"
                        value={form.experience}
                        onChange={handleChange}
                        placeholder="e.g., 5"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                      />
                      {errors.experience && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.experience}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Resume Upload (PDF / DOC / DOCX) *
                      </label>
                      <label className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border border-dashed border-slate-400 bg-slate-50 hover:bg-[#EEF0FA]/50 hover:border-[#3E4095] transition-colors cursor-pointer">
                        <span className="flex items-center gap-2 text-sm text-slate-700 truncate">
                          {resumeFile ? (
                            <>
                              <FileText className="w-4 h-4 text-[#3E4095] shrink-0" />
                              <span className="truncate font-medium">{resumeFile.name}</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-4 h-4 text-slate-500 shrink-0" />
                              <span className="text-slate-500">Choose resume file...</span>
                            </>
                          )}
                        </span>
                        <span className="text-xs font-bold text-[#3E4095] shrink-0">Browse</span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                      {errors.resume && (
                        <p className="mt-1 text-xs text-[#DF292E]">{errors.resume}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Cover Letter / Additional Information
                    </label>
                    <textarea
                      name="coverLetter"
                      rows={4}
                      value={form.coverLetter}
                      onChange={handleChange}
                      placeholder="Highlight your teaching philosophy, research areas, or administrative achievements..."
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                    />
                  </div>

                  <div>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="consent"
                        checked={form.consent}
                        onChange={handleChange}
                        className="mt-1 w-4 h-4 rounded border-slate-300 text-[#3E4095] focus:ring-[#3E4095]"
                      />
                      <span className="text-xs text-slate-600 leading-relaxed">
                        I confirm that the information provided above is accurate and consent to the
                        Dr. D. Y. Patil Educational Federation HR Department reviewing my application
                        for recruitment purposes.
                      </span>
                    </label>
                    {errors.consent && (
                      <p className="mt-1 text-xs text-[#DF292E]">{errors.consent}</p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <span className="text-xs text-slate-500 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#3E4095]" />
                      Applications are sent to {HR_EMAIL}
                    </span>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-[#DF292E] text-white font-bold text-sm shadow-md hover:bg-[#B91C21] disabled:opacity-60 transition-colors duration-250 cursor-pointer"
                    >
                      <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
                      <ArrowRight className="w-4 h-4" />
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
