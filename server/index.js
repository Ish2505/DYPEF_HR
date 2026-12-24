import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import multer from 'multer'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { db, initDatabase, getTodayKolkata, classifyEventTimeStatus } from './db.js'

initDatabase()

const app = express()
app.set('trust proxy', 1)
const PORT = Number(process.env.PORT) || 5000
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex')
const COOKIE_NAME = 'dypef_admin_token'

const UPLOADS_ROOT = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.resolve(process.cwd(), 'server', 'uploads')
const MEDIA_DIR = path.join(UPLOADS_ROOT, 'media')
const RESUMES_DIR = path.join(UPLOADS_ROOT, 'resumes')
fs.mkdirSync(MEDIA_DIR, { recursive: true })
fs.mkdirSync(RESUMES_DIR, { recursive: true })

app.use(express.json({ limit: '2mb' }))
app.use(cookieParser())

// Publicly serve approved website media (images & public event/vacancy PDFs)
app.use('/uploads/media', express.static(MEDIA_DIR))

// ---------------------------------------------------------------------------
// Multer Upload Configurations
// ---------------------------------------------------------------------------
const mediaStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, MEDIA_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`
    cb(null, safeName)
  },
})

const uploadMedia = multer({
  storage: mediaStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedImages = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
    const allowedDocs = ['application/pdf']
    if (allowedImages.includes(file.mimetype) || allowedDocs.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Unsupported file format. Allowed: PNG, JPG, JPEG, WEBP, PDF.'))
    }
  },
})

const resumeStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, RESUMES_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    const safeName = `resume-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`
    cb(null, safeName)
  },
})

const uploadResume = multer({
  storage: resumeStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]
    if (allowed.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Resume must be a PDF, DOC, or DOCX file (max 5 MB).'))
    }
  },
})

// ---------------------------------------------------------------------------
// Auth & Role Middleware
// ---------------------------------------------------------------------------
function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' })
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    const user = db
      .prepare('SELECT id, name, email, username, role, is_active FROM admin_users WHERE id = ?')
      .get(payload.sub)
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Session invalid or account disabled.' })
    }
    req.admin = user
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session.' })
  }
}

function requireSuperAdmin(req, res, next) {
  if (req.admin?.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Insufficient permissions.' })
  }
  next()
}

// ---------------------------------------------------------------------------
// Helper Serializers & Automatic Status Sync
// ---------------------------------------------------------------------------
function syncExpiredVacancies() {
  const today = getTodayKolkata()
  db.prepare(`
    UPDATE vacancies
    SET publish_status = 'Closed', updated_at = ?
    WHERE publish_status = 'Published' AND closing_date != '' AND closing_date < ?
  `).run(new Date().toISOString(), today)
}

function formatEvent(row) {
  const gallery = (() => {
    try {
      return JSON.parse(row.gallery_images || '[]')
    } catch {
      return []
    }
  })()
  const highlights = (() => {
    try {
      return JSON.parse(row.highlights || '[]')
    } catch {
      return []
    }
  })()
  const timeStatus = classifyEventTimeStatus(row.event_date, row.end_date)
  return {
    ...row,
    gallery_images: gallery,
    highlights,
    time_status: timeStatus,
    status: timeStatus === 'Upcoming' ? 'Upcoming Events' : 'Past Events',
    image: row.main_image,
    description: row.short_description,
    date: row.event_date,
  }
}

function formatVacancy(row) {
  const supportingDocs = (() => {
    try {
      return JSON.parse(row.supporting_docs || '[]')
    } catch {
      return []
    }
  })()
  return {
    ...row,
    supporting_docs: supportingDocs,
    employmentType: row.employment_type,
    institutionKey: row.institution_key,
    eligibility: row.qualifications,
  }
}

// ---------------------------------------------------------------------------
// Auth Routes
// ---------------------------------------------------------------------------
app.post('/api/auth/login', (req, res) => {
  const { identifier, password, rememberMe } = req.body || {}
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Email/username and password are required.' })
  }

  const normalized = String(identifier).trim().toLowerCase()
  const user = db
    .prepare(
      'SELECT * FROM admin_users WHERE lower(email) = ? OR lower(username) = ? LIMIT 1'
    )
    .get(normalized, normalized)

  if (!user || !user.is_active || !bcrypt.compareSync(String(password), user.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials. Please check your email/username and password.' })
  }

  const expiresIn = rememberMe ? '7d' : '8h'
  const maxAge = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000

  const token = jwt.sign(
    { sub: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn }
  )

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge,
  })

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
    },
  })
})

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME)
  res.json({ ok: true })
})

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.admin })
})

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body || {}
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
    return res.status(400).json({ error: 'Please enter a valid email address.' })
  }

  const user = db
    .prepare('SELECT id, email FROM admin_users WHERE lower(email) = ? AND is_active = 1')
    .get(String(email).trim().toLowerCase())

  if (user) {
    const rawToken = crypto.randomBytes(24).toString('hex')
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex')
    const now = new Date()
    const expires = new Date(now.getTime() + 30 * 60 * 1000).toISOString()
    db.prepare(`
      INSERT INTO password_resets (id, admin_id, token_hash, expires_at, used, created_at)
      VALUES (?, ?, ?, ?, 0, ?)
    `).run(crypto.randomUUID(), user.id, tokenHash, expires, now.toISOString())
    console.info(`[DYPEF HR Admin] Password reset requested for ${user.email}. Reset token generated (valid 30m).`)
  }

  res.json({
    message:
      'If an authorized administrator account matches that email, password reset instructions have been initiated. Contact the Super Administrator if you need immediate access.',
  })
})

app.post('/api/auth/change-password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {}
  if (!currentPassword || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' })
  }
  const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(req.admin.id)
  if (!bcrypt.compareSync(String(currentPassword), user.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' })
  }
  const nextHash = bcrypt.hashSync(String(newPassword), 12)
  db.prepare('UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
    nextHash,
    new Date().toISOString(),
    req.admin.id
  )
  res.json({ message: 'Password updated successfully.' })
})

// ---------------------------------------------------------------------------
// Public API Routes
// ---------------------------------------------------------------------------
app.get('/api/public/events', (_req, res) => {
  const rows = db
    .prepare("SELECT * FROM events WHERE publish_status = 'Published' ORDER BY event_date DESC")
    .all()
  res.json({ events: rows.map(formatEvent), todayKolkata: getTodayKolkata() })
})

app.get('/api/public/vacancies', (_req, res) => {
  syncExpiredVacancies()
  const rows = db
    .prepare("SELECT * FROM vacancies WHERE publish_status = 'Published' ORDER BY created_at DESC")
    .all()
  res.json({ vacancies: rows.map(formatVacancy) })
})

app.get('/api/public/partnerships', (_req, res) => {
  const rows = db
    .prepare(
      "SELECT * FROM corporate_partnerships WHERE publish_status = 'Published' ORDER BY sort_order ASC, created_at ASC"
    )
    .all()
  res.json({ partnerships: rows })
})

app.get('/api/public/content', (_req, res) => {
  const rows = db.prepare('SELECT key, value FROM website_content').all()
  const content = {}
  for (const r of rows) content[r.key] = r.value
  res.json({ content })
})

app.post('/api/public/corporate-enquiry', (req, res) => {
  const {
    companyName,
    contactPerson,
    designation,
    officialEmail,
    phoneNumber,
    areaOfInterest,
    institutionOfInterest,
    message,
  } = req.body || {}

  if (!companyName || !contactPerson || !officialEmail || !areaOfInterest || !message) {
    return res.status(400).json({ error: 'All required fields must be completed.' })
  }

  const now = new Date().toISOString()
  const id = crypto.randomUUID()
  db.prepare(`
    INSERT INTO enquiries (
      id, type, name, email, phone, company_or_position, institution, category, message, details_json, status, created_at, updated_at
    ) VALUES (?, 'Corporate Enquiry', ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, ?)
  `).run(
    id,
    String(contactPerson).trim(),
    String(officialEmail).trim(),
    String(phoneNumber || '').trim(),
    `${String(companyName).trim()}${designation ? ` (${String(designation).trim()})` : ''}`,
    String(institutionOfInterest || '').trim(),
    String(areaOfInterest).trim(),
    String(message).trim(),
    JSON.stringify({ companyName, designation }),
    now,
    now
  )

  res.status(201).json({ id, message: 'Corporate enquiry recorded successfully.' })
})

app.post('/api/public/career-application', uploadResume.single('resume'), (req, res) => {
  const {
    fullName,
    email,
    phone,
    position,
    institution,
    qualification,
    experience,
    coverLetter,
  } = req.body || {}

  if (!fullName || !email || !phone || !position || !institution || !qualification) {
    return res.status(400).json({ error: 'All required application fields must be provided.' })
  }
  if (!req.file) {
    return res.status(400).json({ error: 'Resume file (PDF, DOC, or DOCX) is required.' })
  }

  const now = new Date().toISOString()
  const id = crypto.randomUUID()
  db.prepare(`
    INSERT INTO enquiries (
      id, type, name, email, phone, company_or_position, institution, category, message, details_json, resume_path, status, created_at, updated_at
    ) VALUES (?, 'Career Application', ?, ?, ?, ?, ?, 'Recruitment', ?, ?, ?, 'New', ?, ?)
  `).run(
    id,
    String(fullName).trim(),
    String(email).trim(),
    String(phone).trim(),
    String(position).trim(),
    String(institution).trim(),
    String(coverLetter || '').trim(),
    JSON.stringify({ qualification, experience, resumeOriginalName: req.file.originalname }),
    req.file.filename,
    now,
    now
  )

  res.status(201).json({ id, message: 'Application submitted successfully.' })
})

// ---------------------------------------------------------------------------
// Protected Admin Routes
// ---------------------------------------------------------------------------
app.get('/api/admin/overview', requireAuth, (_req, res) => {
  syncExpiredVacancies()
  const allEvents = db.prepare('SELECT * FROM events ORDER BY updated_at DESC').all().map(formatEvent)
  const upcomingCount = allEvents.filter((e) => e.time_status === 'Upcoming').length
  const pastCount = allEvents.filter((e) => e.time_status === 'Past').length
  const activeVacancies = db
    .prepare("SELECT COUNT(*) as count FROM vacancies WHERE publish_status = 'Published'")
    .get().count
  const totalApplications = db
    .prepare("SELECT COUNT(*) as count FROM enquiries WHERE type = 'Career Application'")
    .get().count
  const corporateEnquiries = db
    .prepare("SELECT COUNT(*) as count FROM enquiries WHERE type = 'Corporate Enquiry'")
    .get().count

  const recentEvents = allEvents.slice(0, 5)
  const recentVacancies = db
    .prepare('SELECT * FROM vacancies ORDER BY updated_at DESC LIMIT 5')
    .all()
    .map(formatVacancy)
  const recentEnquiries = db
    .prepare('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 5')
    .all()

  res.json({
    stats: {
      totalEvents: allEvents.length,
      upcomingEvents: upcomingCount,
      pastEvents: pastCount,
      activeVacancies,
      totalApplications,
      corporateEnquiries,
    },
    recentEvents,
    recentVacancies,
    recentEnquiries,
  })
})

// Media Upload
app.post('/api/admin/upload', requireAuth, uploadMedia.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' })
  }
  const url = `/uploads/media/${req.file.filename}`
  db.prepare(`
    INSERT INTO media_assets (id, original_name, filename, mime_type, size_bytes, folder, url, uploaded_by, created_at)
    VALUES (?, ?, ?, ?, ?, 'media', ?, ?, ?)
  `).run(
    crypto.randomUUID(),
    req.file.originalname,
    req.file.filename,
    req.file.mimetype,
    req.file.size,
    url,
    req.admin.id,
    new Date().toISOString()
  )
  res.status(201).json({
    url,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
  })
})

// Protected Resume Download
app.get('/api/admin/files/resumes/:filename', requireAuth, (req, res) => {
  const safe = path.basename(req.params.filename)
  const filePath = path.join(RESUMES_DIR, safe)
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Resume file not found.' })
  }
  res.download(filePath, safe)
})

// Admin Events CRUD
app.get('/api/admin/events', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM events ORDER BY event_date DESC').all()
  res.json({ events: rows.map(formatEvent), todayKolkata: getTodayKolkata() })
})

app.post('/api/admin/events', requireAuth, (req, res) => {
  const {
    title,
    short_description,
    full_description = '',
    category,
    event_date,
    end_date = '',
    start_time = '',
    end_time = '',
    venue = '',
    organizing_department = '',
    institution = 'D. Y. Patil Educational Federation',
    main_image = '',
    gallery_images = [],
    poster_pdf = '',
    highlights = [],
    publish_status = 'Published',
  } = req.body || {}

  if (!title || !short_description || !category || !event_date) {
    return res.status(400).json({ error: 'Title, short description, category, and event date are required.' })
  }

  const now = new Date().toISOString()
  const id = `evt-${crypto.randomUUID().slice(0, 8)}`
  db.prepare(`
    INSERT INTO events (
      id, title, short_description, full_description, category, event_date, end_date,
      start_time, end_time, venue, organizing_department, institution, main_image,
      gallery_images, poster_pdf, highlights, publish_status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(title).trim(),
    String(short_description).trim(),
    String(full_description).trim(),
    String(category).trim(),
    String(event_date).trim(),
    String(end_date || '').trim(),
    String(start_time || '').trim(),
    String(end_time || '').trim(),
    String(venue || '').trim(),
    String(organizing_department || '').trim(),
    String(institution || '').trim(),
    String(main_image || '').trim(),
    JSON.stringify(Array.isArray(gallery_images) ? gallery_images : []),
    String(poster_pdf || '').trim(),
    JSON.stringify(Array.isArray(highlights) ? highlights : []),
    ['Draft', 'Published', 'Unpublished'].includes(publish_status) ? publish_status : 'Draft',
    now,
    now
  )

  const created = db.prepare('SELECT * FROM events WHERE id = ?').get(id)
  res.status(201).json({ event: formatEvent(created) })
})

app.put('/api/admin/events/:id', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Event not found.' })

  const b = req.body || {}
  const now = new Date().toISOString()
  db.prepare(`
    UPDATE events SET
      title = ?, short_description = ?, full_description = ?, category = ?,
      event_date = ?, end_date = ?, start_time = ?, end_time = ?, venue = ?,
      organizing_department = ?, institution = ?, main_image = ?, gallery_images = ?,
      poster_pdf = ?, highlights = ?, publish_status = ?, updated_at = ?
    WHERE id = ?
  `).run(
    String(b.title ?? existing.title).trim(),
    String(b.short_description ?? existing.short_description).trim(),
    String(b.full_description ?? existing.full_description).trim(),
    String(b.category ?? existing.category).trim(),
    String(b.event_date ?? existing.event_date).trim(),
    String(b.end_date ?? existing.end_date).trim(),
    String(b.start_time ?? existing.start_time).trim(),
    String(b.end_time ?? existing.end_time).trim(),
    String(b.venue ?? existing.venue).trim(),
    String(b.organizing_department ?? existing.organizing_department).trim(),
    String(b.institution ?? existing.institution).trim(),
    String(b.main_image ?? existing.main_image).trim(),
    JSON.stringify(
      Array.isArray(b.gallery_images)
        ? b.gallery_images
        : JSON.parse(existing.gallery_images || '[]')
    ),
    String(b.poster_pdf ?? existing.poster_pdf).trim(),
    JSON.stringify(
      Array.isArray(b.highlights) ? b.highlights : JSON.parse(existing.highlights || '[]')
    ),
    ['Draft', 'Published', 'Unpublished'].includes(b.publish_status)
      ? b.publish_status
      : existing.publish_status,
    now,
    req.params.id
  )

  const updated = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id)
  res.json({ event: formatEvent(updated) })
})

app.delete('/api/admin/events/:id', requireAuth, (req, res) => {
  const result = db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id)
  if (result.changes === 0) return res.status(404).json({ error: 'Event not found.' })
  res.json({ ok: true })
})

// Admin Vacancies CRUD
app.get('/api/admin/vacancies', requireAuth, (_req, res) => {
  syncExpiredVacancies()
  const rows = db.prepare('SELECT * FROM vacancies ORDER BY created_at DESC').all()
  res.json({ vacancies: rows.map(formatVacancy) })
})

app.post('/api/admin/vacancies', requireAuth, (req, res) => {
  const b = req.body || {}
  if (!b.title || !b.department || !b.description || !b.qualifications) {
    return res.status(400).json({ error: 'Title, department, description, and qualifications are required.' })
  }

  const now = new Date().toISOString()
  const id = `job-${crypto.randomUUID().slice(0, 8)}`
  const instKey = b.institution?.includes('DYPCOEI') && !b.institution?.includes('DYPIMED')
    ? 'DYPCOEI'
    : b.institution?.includes('DYPIMED') && !b.institution?.includes('DYPCOEI')
    ? 'DYPIMED'
    : 'Federation'

  db.prepare(`
    INSERT INTO vacancies (
      id, title, department, institution, institution_key, category, employment_type,
      vacancies_count, location, description, responsibilities, qualifications,
      experience_required, skills_required, salary_scale, opening_date, closing_date,
      instructions, notification_pdf, supporting_docs, publish_status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(b.title).trim(),
    String(b.department).trim(),
    String(b.institution || 'D. Y. Patil Educational Federation (DYPCOEI & DYPIMED)').trim(),
    b.institution_key || instKey,
    String(b.category || 'Teaching / Faculty Positions').trim(),
    String(b.employment_type || 'Full-Time').trim(),
    Number(b.vacancies_count) || 1,
    String(b.location || 'Varale, Talegaon Dabhade, Pune').trim(),
    String(b.description).trim(),
    String(b.responsibilities || '').trim(),
    String(b.qualifications).trim(),
    String(b.experience_required || '').trim(),
    String(b.skills_required || '').trim(),
    String(b.salary_scale || '').trim(),
    String(b.opening_date || '').trim(),
    String(b.closing_date || '').trim(),
    String(b.instructions || '').trim(),
    String(b.notification_pdf || '').trim(),
    JSON.stringify(Array.isArray(b.supporting_docs) ? b.supporting_docs : []),
    ['Draft', 'Published', 'Closed'].includes(b.publish_status) ? b.publish_status : 'Published',
    now,
    now
  )

  const created = db.prepare('SELECT * FROM vacancies WHERE id = ?').get(id)
  res.status(201).json({ vacancy: formatVacancy(created) })
})

app.put('/api/admin/vacancies/:id', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM vacancies WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Vacancy not found.' })

  const b = req.body || {}
  const now = new Date().toISOString()
  const nextInst = String(b.institution ?? existing.institution).trim()
  const instKey = b.institution_key || (
    nextInst.includes('DYPCOEI') && !nextInst.includes('DYPIMED')
      ? 'DYPCOEI'
      : nextInst.includes('DYPIMED') && !nextInst.includes('DYPCOEI')
      ? 'DYPIMED'
      : 'Federation'
  )

  db.prepare(`
    UPDATE vacancies SET
      title = ?, department = ?, institution = ?, institution_key = ?, category = ?,
      employment_type = ?, vacancies_count = ?, location = ?, description = ?,
      responsibilities = ?, qualifications = ?, experience_required = ?, skills_required = ?,
      salary_scale = ?, opening_date = ?, closing_date = ?, instructions = ?,
      notification_pdf = ?, supporting_docs = ?, publish_status = ?, updated_at = ?
    WHERE id = ?
  `).run(
    String(b.title ?? existing.title).trim(),
    String(b.department ?? existing.department).trim(),
    nextInst,
    instKey,
    String(b.category ?? existing.category).trim(),
    String(b.employment_type ?? existing.employment_type).trim(),
    Number(b.vacancies_count ?? existing.vacancies_count) || 1,
    String(b.location ?? existing.location).trim(),
    String(b.description ?? existing.description).trim(),
    String(b.responsibilities ?? existing.responsibilities).trim(),
    String(b.qualifications ?? existing.qualifications).trim(),
    String(b.experience_required ?? existing.experience_required).trim(),
    String(b.skills_required ?? existing.skills_required).trim(),
    String(b.salary_scale ?? existing.salary_scale).trim(),
    String(b.opening_date ?? existing.opening_date).trim(),
    String(b.closing_date ?? existing.closing_date).trim(),
    String(b.instructions ?? existing.instructions).trim(),
    String(b.notification_pdf ?? existing.notification_pdf).trim(),
    JSON.stringify(
      Array.isArray(b.supporting_docs)
        ? b.supporting_docs
        : JSON.parse(existing.supporting_docs || '[]')
    ),
    ['Draft', 'Published', 'Closed'].includes(b.publish_status)
      ? b.publish_status
      : existing.publish_status,
    now,
    req.params.id
  )

  const updated = db.prepare('SELECT * FROM vacancies WHERE id = ?').get(req.params.id)
  res.json({ vacancy: formatVacancy(updated) })
})

app.delete('/api/admin/vacancies/:id', requireAuth, (req, res) => {
  const result = db.prepare('DELETE FROM vacancies WHERE id = ?').run(req.params.id)
  if (result.changes === 0) return res.status(404).json({ error: 'Vacancy not found.' })
  res.json({ ok: true })
})

// Admin Corporate Partnerships CRUD
app.get('/api/admin/partnerships', requireAuth, (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM corporate_partnerships ORDER BY sort_order ASC, created_at ASC')
    .all()
  res.json({ partnerships: rows })
})

app.post('/api/admin/partnerships', requireAuth, (req, res) => {
  const b = req.body || {}
  if (!b.title || !b.description) {
    return res.status(400).json({ error: 'Title and description are required.' })
  }
  const now = new Date().toISOString()
  const id = `corp-${crypto.randomUUID().slice(0, 8)}`
  db.prepare(`
    INSERT INTO corporate_partnerships (
      id, title, partner_name, category, description, details, image, publish_status, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(b.title).trim(),
    String(b.partner_name || '').trim(),
    String(b.category || 'Collaboration').trim(),
    String(b.description).trim(),
    String(b.details || '').trim(),
    String(b.image || '/images/corporate-event.jpg').trim(),
    b.publish_status === 'Unpublished' ? 'Unpublished' : 'Published',
    Number(b.sort_order) || 99,
    now,
    now
  )
  const created = db.prepare('SELECT * FROM corporate_partnerships WHERE id = ?').get(id)
  res.status(201).json({ partnership: created })
})

app.put('/api/admin/partnerships/:id', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM corporate_partnerships WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Partnership entry not found.' })
  const b = req.body || {}
  const now = new Date().toISOString()
  db.prepare(`
    UPDATE corporate_partnerships SET
      title = ?, partner_name = ?, category = ?, description = ?, details = ?,
      image = ?, publish_status = ?, sort_order = ?, updated_at = ?
    WHERE id = ?
  `).run(
    String(b.title ?? existing.title).trim(),
    String(b.partner_name ?? existing.partner_name).trim(),
    String(b.category ?? existing.category).trim(),
    String(b.description ?? existing.description).trim(),
    String(b.details ?? existing.details).trim(),
    String(b.image ?? existing.image).trim(),
    b.publish_status === 'Unpublished' ? 'Unpublished' : 'Published',
    Number(b.sort_order ?? existing.sort_order) || 0,
    now,
    req.params.id
  )
  const updated = db.prepare('SELECT * FROM corporate_partnerships WHERE id = ?').get(req.params.id)
  res.json({ partnership: updated })
})

app.delete('/api/admin/partnerships/:id', requireAuth, (req, res) => {
  const result = db.prepare('DELETE FROM corporate_partnerships WHERE id = ?').run(req.params.id)
  if (result.changes === 0) return res.status(404).json({ error: 'Partnership entry not found.' })
  res.json({ ok: true })
})

// Admin Website Content CMS
app.get('/api/admin/content', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM website_content ORDER BY section ASC, key ASC').all()
  res.json({ items: rows })
})

app.put('/api/admin/content', requireAuth, (req, res) => {
  const { updates } = req.body || {}
  if (!Array.isArray(updates)) {
    return res.status(400).json({ error: 'Updates array is required.' })
  }
  const now = new Date().toISOString()
  const stmt = db.prepare('UPDATE website_content SET value = ?, updated_at = ? WHERE key = ?')
  for (const item of updates) {
    if (item.key && typeof item.value === 'string') {
      stmt.run(item.value.trim(), now, item.key)
    }
  }
  const rows = db.prepare('SELECT * FROM website_content ORDER BY section ASC, key ASC').all()
  res.json({ items: rows })
})

// Admin Enquiries & Applications
app.get('/api/admin/enquiries', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM enquiries ORDER BY created_at DESC').all()
  res.json({ enquiries: rows })
})

app.patch('/api/admin/enquiries/:id', requireAuth, (req, res) => {
  const { status } = req.body || {}
  if (!['New', 'In Progress', 'Resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' })
  }
  const result = db
    .prepare('UPDATE enquiries SET status = ?, updated_at = ? WHERE id = ?')
    .run(status, new Date().toISOString(), req.params.id)
  if (result.changes === 0) return res.status(404).json({ error: 'Enquiry not found.' })
  const updated = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(req.params.id)
  res.json({ enquiry: updated })
})

app.get('/api/admin/enquiries/export/csv', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM enquiries ORDER BY created_at DESC').all()
  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`
  const header = ['ID', 'Type', 'Name', 'Email', 'Phone', 'Company/Position', 'Institution', 'Category', 'Message', 'Status', 'Submitted At']
  const lines = [
    header.join(','),
    ...rows.map((r) =>
      [
        r.id,
        r.type,
        r.name,
        r.email,
        r.phone,
        r.company_or_position,
        r.institution,
        r.category,
        r.message,
        r.status,
        r.created_at,
      ]
        .map(escapeCsv)
        .join(',')
    ),
  ]
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', 'attachment; filename="dypef-hr-enquiries.csv"')
  res.send(lines.join('\n'))
})

// Admin Users Management (Super Admin only)
app.get('/api/admin/users', requireAuth, (_req, res) => {
  const rows = db
    .prepare('SELECT id, name, email, username, role, is_active, created_at FROM admin_users ORDER BY created_at ASC')
    .all()
  res.json({ users: rows })
})

app.post('/api/admin/users', requireAuth, requireSuperAdmin, (req, res) => {
  const { name, email, username, password, role = 'HR_ADMIN' } = req.body || {}
  if (!name || !email || !username || !password || String(password).length < 8) {
    return res.status(400).json({ error: 'Name, email, username, and password (8+ chars) are required.' })
  }
  const now = new Date().toISOString()
  const id = crypto.randomUUID()
  const hash = bcrypt.hashSync(String(password), 12)
  try {
    db.prepare(`
      INSERT INTO admin_users (id, name, email, username, password_hash, role, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(
      id,
      String(name).trim(),
      String(email).trim().toLowerCase(),
      String(username).trim(),
      hash,
      role === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'HR_ADMIN',
      now,
      now
    )
  } catch {
    return res.status(409).json({ error: 'An admin with that email or username already exists.' })
  }
  const created = db
    .prepare('SELECT id, name, email, username, role, is_active, created_at FROM admin_users WHERE id = ?')
    .get(id)
  res.status(201).json({ user: created })
})

// Global Multer / Error Handler
app.use((err, _req, res, _next) => {
  if (err) {
    return res.status(400).json({ error: err.message || 'Request failed.' })
  }
  res.status(500).json({ error: 'Internal server error.' })
})

// Serve built frontend in production
const DIST_DIR = path.resolve(process.cwd(), 'dist')
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next()
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`[DYPEF HR Server] Running on http://localhost:${PORT}`)
})
