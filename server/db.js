import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'server', 'data')
fs.mkdirSync(DATA_DIR, { recursive: true })

const DB_PATH = path.join(DATA_DIR, 'dypef_hr.db')
export const db = new DatabaseSync(DB_PATH)

db.exec('PRAGMA foreign_keys = ON;')
db.exec('PRAGMA journal_mode = WAL;')

export function getTodayKolkata() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export function classifyEventTimeStatus(eventDate, endDate) {
  const effectiveEnd = endDate && endDate.trim() ? endDate.trim() : eventDate
  if (!effectiveEnd) return 'Upcoming'
  return effectiveEnd < getTodayKolkata() ? 'Past' : 'Upcoming'
}

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'HR_ADMIN',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      token_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS event_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      short_description TEXT NOT NULL,
      full_description TEXT DEFAULT '',
      category TEXT NOT NULL,
      event_date TEXT NOT NULL,
      end_date TEXT DEFAULT '',
      start_time TEXT DEFAULT '',
      end_time TEXT DEFAULT '',
      venue TEXT DEFAULT '',
      organizing_department TEXT DEFAULT '',
      institution TEXT DEFAULT '',
      main_image TEXT DEFAULT '',
      gallery_images TEXT DEFAULT '[]',
      poster_pdf TEXT DEFAULT '',
      highlights TEXT DEFAULT '[]',
      publish_status TEXT NOT NULL DEFAULT 'Published',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS vacancies (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      department TEXT NOT NULL,
      institution TEXT NOT NULL,
      institution_key TEXT NOT NULL DEFAULT 'Federation',
      category TEXT NOT NULL,
      employment_type TEXT NOT NULL DEFAULT 'Full-Time',
      vacancies_count INTEGER NOT NULL DEFAULT 1,
      location TEXT DEFAULT 'Varale, Talegaon Dabhade, Pune',
      description TEXT NOT NULL,
      responsibilities TEXT DEFAULT '',
      qualifications TEXT NOT NULL,
      experience_required TEXT DEFAULT '',
      skills_required TEXT DEFAULT '',
      salary_scale TEXT DEFAULT '',
      opening_date TEXT DEFAULT '',
      closing_date TEXT DEFAULT '',
      instructions TEXT DEFAULT '',
      notification_pdf TEXT DEFAULT '',
      supporting_docs TEXT DEFAULT '[]',
      publish_status TEXT NOT NULL DEFAULT 'Published',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS corporate_partnerships (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      partner_name TEXT DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Collaboration Initiative',
      description TEXT NOT NULL,
      details TEXT DEFAULT '',
      image TEXT DEFAULT '',
      publish_status TEXT NOT NULL DEFAULT 'Published',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS website_content (
      key TEXT PRIMARY KEY,
      section TEXT NOT NULL,
      label TEXT NOT NULL,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      company_or_position TEXT DEFAULT '',
      institution TEXT DEFAULT '',
      category TEXT DEFAULT '',
      message TEXT DEFAULT '',
      details_json TEXT DEFAULT '{}',
      resume_path TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'New',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id TEXT PRIMARY KEY,
      original_name TEXT NOT NULL,
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      folder TEXT NOT NULL,
      url TEXT NOT NULL,
      uploaded_by TEXT,
      created_at TEXT NOT NULL
    );
  `)

  seedInitialData()
}

function seedInitialData() {
  const now = new Date().toISOString()

  // 1. Seed default Admin User from environment variables if none exist
  const adminCount = db.prepare('SELECT COUNT(*) as count FROM admin_users').get().count
  if (adminCount === 0) {
    const email = (process.env.ADMIN_EMAIL || 'hr@dypatilef.com').trim().toLowerCase()
    const username = (process.env.ADMIN_USERNAME || 'dypef_admin').trim()
    const password = process.env.ADMIN_PASSWORD || 'Dypef@Admin2026!'
    const hash = bcrypt.hashSync(password, 12)
    db.prepare(`
      INSERT INTO admin_users (id, name, email, username, password_hash, role, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(crypto.randomUUID(), 'DYPEF HR Administrator', email, username, hash, 'SUPER_ADMIN', now, now)
  }

  // 2. Seed Event Categories
  const categories = [
    'Workshops',
    'Seminars',
    'Faculty Development Programmes',
    'Corporate Interaction Sessions',
    'Campus Activities',
  ]
  const insertCat = db.prepare(
    'INSERT OR IGNORE INTO event_categories (id, name, slug, created_at) VALUES (?, ?, ?, ?)'
  )
  for (const name of categories) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    insertCat.run(crypto.randomUUID(), name, slug, now)
  }

  // 3. Seed existing 8 Events if empty
  const eventCount = db.prepare('SELECT COUNT(*) as count FROM events').get().count
  if (eventCount === 0) {
    const initialEvents = [
      {
        id: 'evt-1',
        title: 'Industry Expert Interaction: Future of AI & Enterprise Engineering',
        short_description:
          'An interactive leadership dialogue bringing senior technology architects and engineering faculty together to align curriculum with emerging enterprise skillsets.',
        full_description:
          'An interactive leadership dialogue bringing senior technology architects and engineering faculty together to align curriculum with emerging enterprise skillsets and capstone project mentorship.',
        category: 'Corporate Interaction Sessions',
        event_date: '2027-02-18',
        end_date: '',
        start_time: '10:00',
        end_time: '13:00',
        venue: 'Central Seminar Hall, Varale Campus',
        organizing_department: 'Training, Placement & Corporate Relations',
        institution: 'Dr. D. Y. Patil College of Engineering & Innovation',
        main_image: '/images/corporate-event.jpg',
        highlights: [
          'Keynote session with industry technology leaders',
          'Curriculum advisory & capstone project alignment',
          'Networking forum for faculty and final-year students',
        ],
      },
      {
        id: 'evt-2',
        title: 'Faculty Development Programme on Outcome-Based Pedagogy & Research',
        short_description:
          'A five-day federation-wide academic enrichment workshop focused on research grant writing, modern teaching methodologies, and academic leadership.',
        full_description:
          'A five-day federation-wide academic enrichment workshop focused on research grant writing, modern teaching methodologies, NAAC/NBA accreditation benchmarks, and academic leadership.',
        category: 'Faculty Development Programmes',
        event_date: '2027-03-10',
        end_date: '2027-03-14',
        start_time: '09:30',
        end_time: '16:30',
        venue: 'DYPEF Academic Auditorium',
        organizing_department: 'Human Resources & Academic Excellence Cell',
        institution: 'D. Y. Patil Educational Federation',
        main_image: '/images/hr-collaboration.jpg',
        highlights: [
          'Interactive sessions on NAAC & NBA quality benchmarks',
          'Collaborative interdisciplinary research clinics',
          'Hands-on digital pedagogy and assessment tools',
        ],
      },
      {
        id: 'evt-3',
        title: 'National Technical Symposium & Innovation Workshop',
        short_description:
          'A premier technical symposium featuring hands-on workshops, engineering project showcases, and industry-judged innovation challenges.',
        full_description:
          'A premier technical symposium featuring hands-on workshops, engineering project showcases, peer-reviewed technical tracks, and industry-judged innovation challenges.',
        category: 'Workshops',
        event_date: '2027-04-08',
        end_date: '2027-04-09',
        start_time: '09:00',
        end_time: '17:00',
        venue: 'DYPCOEI Main Quadrangle & Labs',
        organizing_department: 'Department of Computer & Engineering Sciences',
        institution: 'Dr. D. Y. Patil College of Engineering & Innovation',
        main_image: '/images/dypcoei-campus.png',
        highlights: [
          'Peer-reviewed technical paper tracks',
          'Industry-sponsored prototype exhibition',
          'Expert panel on sustainable engineering solutions',
        ],
      },
      {
        id: 'evt-4',
        title: 'Corporate Recruitment Drive & Talent Connect',
        short_description:
          'Coordinated campus recruitment and pre-placement engagement connecting final-year engineering, MBA, and MCA graduates with leading corporate employers.',
        full_description:
          'Coordinated campus recruitment and pre-placement engagement connecting final-year engineering, MBA, and MCA graduates with leading corporate employers through structured assessments and interviews.',
        category: 'Corporate Interaction Sessions',
        event_date: '2027-05-05',
        end_date: '',
        start_time: '09:00',
        end_time: '17:30',
        venue: 'Training & Placement Cell, Varale Campus',
        organizing_department: 'Corporate Relations & Placement Cell',
        institution: 'D. Y. Patil Educational Federation',
        main_image: '/images/dypimed-campus.jpg',
        highlights: [
          'Structured aptitude, technical, and HR interview rounds',
          'Dedicated corporate hospitality and briefing lounges',
          'Internship-to-hire pathways for graduating cohorts',
        ],
      },
      {
        id: 'evt-5',
        title: 'Raas Dandiya & Garba Night 2026',
        short_description:
          'A vibrant celebration of traditional Indian culture, music and dance, bringing students and the college community together for an evening of Raas and Garba.',
        full_description:
          'A vibrant celebration of traditional Indian culture, music and dance, bringing students and the college community together for an evening of Raas and Garba.',
        category: 'Campus Activities',
        event_date: '2026-10-12',
        end_date: '',
        start_time: '18:00',
        end_time: '21:30',
        venue: 'Campus Grounds',
        organizing_department: 'Cultural & Student Welfare Committee',
        institution: 'D. Y. Patil Educational Federation',
        main_image: '/images/dandiya.jpg',
        highlights: [
          'Traditional Indian culture, music, and dance celebration',
          'Students and college community participating together',
          'Festive evening of Raas and Garba on campus',
        ],
      },
      {
        id: 'evt-6',
        title: 'Ganesh Chaturthi Celebration',
        short_description:
          'A celebration of Ganesh Chaturthi at the college, featuring devotional Aarti and the traditional Ganpati Visarjan ceremony, with students and faculty participating together.',
        full_description:
          'A celebration of Ganesh Chaturthi at the college, featuring devotional Aarti and the traditional Ganpati Visarjan ceremony, with students and faculty participating together.',
        category: 'Campus Activities',
        event_date: '2026-09-14',
        end_date: '',
        start_time: '10:00',
        end_time: '14:00',
        venue: 'Campus Main Lobby',
        organizing_department: 'Cultural Committee',
        institution: 'D. Y. Patil Educational Federation',
        main_image: '/images/ganpati.jpg',
        highlights: [
          'Devotional Aarti ceremony on campus',
          'Traditional Ganpati Visarjan celebration',
          'Joint participation by students and faculty',
        ],
      },
      {
        id: 'evt-7',
        title: 'Karandak 2K27 – Season 2',
        short_description:
          'A grand cultural celebration featuring a variety of performances, competitions and activities that bring together creativity, enthusiasm and talent from across the college community.',
        full_description:
          'A grand cultural celebration featuring a variety of performances, competitions and activities that bring together creativity, enthusiasm and talent from across the college community.',
        category: 'Campus Activities',
        event_date: '2026-11-20',
        end_date: '',
        start_time: '10:00',
        end_time: '19:00',
        venue: 'Varale Campus Amphitheater',
        organizing_department: 'Student Cultural Council',
        institution: 'D. Y. Patil Educational Federation',
        main_image: '/images/karandak.jpg',
        highlights: [
          'Cultural performances and student competitions',
          'Campus-wide creative participation and enthusiasm',
          'Showcasing diverse talent across the college community',
        ],
      },
      {
        id: 'evt-8',
        title: 'Talent Showcase – Friday Showcase',
        short_description:
          'A platform for students to showcase their talents through dance, drama, singing and other creative performances, celebrating the diverse abilities of the college community.',
        full_description:
          'A platform for students to showcase their talents through dance, drama, singing and other creative performances, celebrating the diverse abilities of the college community.',
        category: 'Campus Activities',
        event_date: '2026-08-21',
        end_date: '',
        start_time: '16:00',
        end_time: '18:30',
        venue: 'Campus Amphitheater',
        organizing_department: 'Student Activities Cell',
        institution: 'D. Y. Patil Educational Federation',
        main_image: '/images/talent-showcase.jpg',
        highlights: [
          'Student performances in dance, drama, and singing',
          'Creative platform celebrating diverse student abilities',
          'Engaging cultural participation across the campus',
        ],
      },
    ]

    const insertEvt = db.prepare(`
      INSERT INTO events (
        id, title, short_description, full_description, category, event_date, end_date,
        start_time, end_time, venue, organizing_department, institution, main_image,
        gallery_images, poster_pdf, highlights, publish_status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', '', ?, 'Published', ?, ?)
    `)
    for (const evt of initialEvents) {
      insertEvt.run(
        evt.id,
        evt.title,
        evt.short_description,
        evt.full_description,
        evt.category,
        evt.event_date,
        evt.end_date,
        evt.start_time,
        evt.end_time,
        evt.venue,
        evt.organizing_department,
        evt.institution,
        evt.main_image,
        JSON.stringify(evt.highlights),
        now,
        now
      )
    }
  }

  // 4. Seed existing 6 Vacancies if empty
  const vacCount = db.prepare('SELECT COUNT(*) as count FROM vacancies').get().count
  if (vacCount === 0) {
    const initialVacancies = [
      {
        id: 'job-1',
        title: 'Assistant Professor — Computer Engineering',
        department: 'Department of Computer Engineering',
        institution: 'Dr. D. Y. Patil College of Engineering & Innovation (DYPCOEI)',
        institution_key: 'DYPCOEI',
        category: 'Teaching / Faculty Positions',
        employment_type: 'Full-Time',
        vacancies_count: 2,
        location: 'Varale, Talegaon Dabhade, Pune',
        description:
          'Deliver undergraduate and postgraduate instruction, mentor student research projects, and contribute to departmental accreditation and lab development.',
        responsibilities:
          'Conduct lectures and laboratory practicals, guide student capstone projects, publish research papers, and participate in NAAC/NBA academic documentation.',
        qualifications:
          'M.E./M.Tech or Ph.D. in Computer Engineering / IT as per AICTE & SPPU norms.',
        experience_required: '2–5 Years Teaching / Research',
        skills_required: 'Data Structures, Cloud Computing, AI/ML, Outcome-Based Education',
        opening_date: '2026-12-01',
        closing_date: '2027-06-30',
      },
      {
        id: 'job-2',
        title: 'Associate Professor — Management Studies (HR & Strategy)',
        department: 'Department of Management (MBA)',
        institution: 'Dr. D. Y. Patil Institute of Management and Entrepreneur Development (DYPIMED)',
        institution_key: 'DYPIMED',
        category: 'Teaching / Faculty Positions',
        employment_type: 'Full-Time',
        vacancies_count: 1,
        location: 'Varale, Talegaon Dabhade, Pune',
        description:
          'Lead postgraduate teaching in Human Resource Management and Strategic Management, guide MBA research, and foster corporate linkages.',
        responsibilities:
          'Teach MBA core and HR specialisation courses, mentor summer internship projects, and coordinate industry guest interactions.',
        qualifications:
          'Ph.D. in Management with First Class MBA and minimum 8 years of teaching/industry experience.',
        experience_required: '8+ Years Teaching / Industry',
        skills_required: 'Strategic HRM, Organisational Behaviour, Case Method Pedagogy',
        opening_date: '2026-12-01',
        closing_date: '2027-06-30',
      },
      {
        id: 'job-3',
        title: 'Corporate Relations & Placement Officer',
        department: 'Training, Placement & Corporate Relations Cell',
        institution: 'D. Y. Patil Educational Federation (DYPCOEI & DYPIMED)',
        institution_key: 'Federation',
        category: 'Management and Support Roles',
        employment_type: 'Full-Time',
        vacancies_count: 1,
        location: 'Varale, Talegaon Dabhade, Pune',
        description:
          'Build and nurture corporate partnerships, coordinate campus recruitment drives, internships, and industry collaborations across both engineering and management campuses.',
        responsibilities:
          'Engage corporate HR teams, organize campus placement drives, manage internship pipelines, and coordinate corporate training sessions.',
        qualifications:
          'MBA / Master’s degree with 3–5 years of experience in campus placements or corporate HR.',
        experience_required: '3–5 Years in Campus Placements / Corporate HR',
        skills_required: 'Corporate Outreach, Stakeholder Management, Placement Coordination',
        opening_date: '2026-12-01',
        closing_date: '2027-06-30',
      },
      {
        id: 'job-4',
        title: 'Senior Laboratory Technician — Robotics & AI Lab',
        department: 'Department of Artificial Intelligence & Data Science',
        institution: 'Dr. D. Y. Patil College of Engineering & Innovation (DYPCOEI)',
        institution_key: 'DYPCOEI',
        category: 'Technical Staff',
        employment_type: 'Full-Time',
        vacancies_count: 1,
        location: 'Varale, Talegaon Dabhade, Pune',
        description:
          'Maintain computing clusters, IoT/robotics hardware kits, and assist faculty and students during practical laboratory sessions and project builds.',
        responsibilities:
          'Configure lab workstations, maintain hardware inventory, and support students during practical sessions.',
        qualifications:
          'Diploma or B.E./B.Sc. in Electronics / Computer Science with 2+ years lab experience.',
        experience_required: '2+ Years Lab Maintenance',
        skills_required: 'Linux, Embedded Systems, Networking, Lab Hardware Troubleshooting',
        opening_date: '2026-12-01',
        closing_date: '2027-06-30',
      },
      {
        id: 'job-5',
        title: 'HR & Academic Administration Executive',
        department: 'Human Resources & Administration',
        institution: 'D. Y. Patil Educational Federation (DYPCOEI & DYPIMED)',
        institution_key: 'Federation',
        category: 'Administrative Staff',
        employment_type: 'Full-Time',
        vacancies_count: 1,
        location: 'Varale, Talegaon Dabhade, Pune',
        description:
          'Support faculty onboarding, employee records, statutory compliance documentation, and coordination of federation-wide HR initiatives.',
        responsibilities:
          'Maintain HR records, coordinate interview schedules, process onboarding documentation, and support statutory filings.',
        qualifications:
          'Graduate/Postgraduate in HR or Administration with strong communication and MS Office skills.',
        experience_required: '1–3 Years HR Administration',
        skills_required: 'HR Operations, MS Excel, Recruitment Coordination, Documentation',
        opening_date: '2026-12-01',
        closing_date: '2027-06-30',
      },
      {
        id: 'job-6',
        title: 'Library Assistant & Digital Resource Coordinator',
        department: 'Central Knowledge Resource Centre',
        institution: 'Dr. D. Y. Patil Institute of Management and Entrepreneur Development (DYPIMED)',
        institution_key: 'DYPIMED',
        category: 'Non-Teaching Staff',
        employment_type: 'Contract',
        vacancies_count: 1,
        location: 'Varale, Talegaon Dabhade, Pune',
        description:
          'Manage digital journal subscriptions, cataloguing, student/faculty circulation services, and research database support.',
        responsibilities:
          'Assist faculty and students with e-journals, manage circulation desk, and maintain library catalogue records.',
        qualifications: 'B.Lib.I.Sc. / M.Lib.I.Sc. with familiarity in library automation software.',
        experience_required: '1+ Year Library Operations',
        skills_required: 'KOHA / Library Automation, Digital Repositories, Cataloguing',
        opening_date: '2026-12-01',
        closing_date: '2027-06-30',
      },
    ]

    const insertVac = db.prepare(`
      INSERT INTO vacancies (
        id, title, department, institution, institution_key, category, employment_type,
        vacancies_count, location, description, responsibilities, qualifications,
        experience_required, skills_required, salary_scale, opening_date, closing_date,
        instructions, notification_pdf, supporting_docs, publish_status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?, '', '', '[]', 'Published', ?, ?)
    `)
    for (const v of initialVacancies) {
      insertVac.run(
        v.id,
        v.title,
        v.department,
        v.institution,
        v.institution_key,
        v.category,
        v.employment_type,
        v.vacancies_count,
        v.location,
        v.description,
        v.responsibilities,
        v.qualifications,
        v.experience_required,
        v.skills_required,
        v.opening_date,
        v.closing_date,
        now,
        now
      )
    }
  }

  // 5. Seed existing 6 Corporate Partnerships if empty
  const corpCount = db.prepare('SELECT COUNT(*) as count FROM corporate_partnerships').get().count
  if (corpCount === 0) {
    const initialPartnerships = [
      {
        id: 'corp-1',
        title: 'Campus Recruitment',
        category: 'Recruitment',
        image: '/images/corp-recruitment.jpg',
        description:
          'Streamlined on-campus and pooled hiring drives for B.E., MBA, and MCA graduates with dedicated interview and assessment infrastructure.',
        details: 'Full-day recruitment lounges, aptitude labs, and dedicated placement coordinators.',
        sort_order: 1,
      },
      {
        id: 'corp-2',
        title: 'Internship Opportunities',
        category: 'Internships',
        image: '/images/corp-internship.jpg',
        description:
          'Structured 6-week to 6-month industry internships allowing organisations to mentor and evaluate emerging engineering and management talent.',
        details: 'Academic credit-aligned summer and final-semester internships across domains.',
        sort_order: 2,
      },
      {
        id: 'corp-3',
        title: 'Industry–Academia Collaboration',
        category: 'Collaboration',
        image: '/images/hr-collaboration.jpg',
        description:
          'Joint curriculum advisory boards, live industry problem statements, and co-developed technical and management electives.',
        details: 'Collaborative curriculum reviews and industry-sponsored capstone projects.',
        sort_order: 3,
      },
      {
        id: 'corp-4',
        title: 'Guest Lectures & Expert Sessions',
        category: 'Guest Lectures',
        image: '/images/corp-guest-lecture.jpg',
        description:
          'Invite senior executives, domain architects, and founders to share practical industry perspectives with students and faculty.',
        details: 'Leadership talks, technical masterclasses, and career readiness seminars.',
        sort_order: 4,
      },
      {
        id: 'corp-5',
        title: 'Corporate Training',
        category: 'Training',
        image: '/images/corp-training.jpg',
        description:
          'Customized executive upskilling, management development programmes, and technical workshops hosted on campus or virtually.',
        details: 'Tailored faculty-led and industry-certified training modules.',
        sort_order: 5,
      },
      {
        id: 'corp-6',
        title: 'Research & Innovation Partnerships',
        category: 'Research',
        image: '/images/corporate-event.jpg',
        description:
          'Collaborative R&D projects, sponsored laboratories, consultancy assignments, and joint intellectual property initiatives.',
        details: 'Applied research partnerships with DYPCOEI & DYPIMED faculty teams.',
        sort_order: 6,
      },
    ]

    const insertCorp = db.prepare(`
      INSERT INTO corporate_partnerships (
        id, title, partner_name, category, description, details, image, publish_status, sort_order, created_at, updated_at
      ) VALUES (?, ?, '', ?, ?, ?, ?, 'Published', ?, ?, ?)
    `)
    for (const c of initialPartnerships) {
      insertCorp.run(
        c.id,
        c.title,
        c.category,
        c.description,
        c.details,
        c.image,
        c.sort_order,
        now,
        now
      )
    }
  }

  // 6. Seed Website Content if empty
  const contentCount = db.prepare('SELECT COUNT(*) as count FROM website_content').get().count
  if (contentCount === 0) {
    const initialContent = [
      {
        key: 'hero_headline',
        section: 'Homepage Hero',
        label: 'Hero Headline',
        value: 'Connecting Talent, Academia & Industry',
      },
      {
        key: 'hero_subtitle',
        section: 'Homepage Hero',
        label: 'Hero Supporting Text',
        value:
          'Building meaningful opportunities through people, partnerships and professional excellence at Dr. D. Y. Patil Educational Federation.',
      },
      {
        key: 'events_section_subtitle',
        section: 'Homepage Events',
        label: 'Latest Events & Activities Subtitle',
        value:
          'Academic workshops, faculty development programmes, and industry interactions across our campuses.',
      },
      {
        key: 'about_hr_heading',
        section: 'About HR',
        label: 'About HR Heading',
        value: 'People Are at the Heart of Our Institution',
      },
      {
        key: 'about_hr_description',
        section: 'About HR',
        label: 'About HR Description',
        value:
          'Our HR department supports institutional growth by attracting talented professionals, encouraging employee development, strengthening workplace culture and building meaningful relationships with industry partners.',
      },
      {
        key: 'about_hr_image',
        section: 'About HR',
        label: 'About HR Section Image',
        value: '/images/hr-collaboration.jpg',
      },
      {
        key: 'dypcoei_description',
        section: 'Institutions',
        label: 'DYPCOEI Description',
        value:
          'Committed to cultivating engineering excellence, applied research, and industry-ready technical talent through modern laboratories, interdisciplinary innovation, and outcome-based education.',
      },
      {
        key: 'dypimed_description',
        section: 'Institutions',
        label: 'DYPIMED Description',
        value:
          'Fostering corporate leadership, entrepreneurial thinking, and management acumen through MBA and MCA programmes designed in close collaboration with industry practitioners.',
      },
      {
        key: 'contact_email',
        section: 'Contact & Footer',
        label: 'Official HR Email',
        value: 'hr@dypatilef.com',
      },
      {
        key: 'contact_address',
        section: 'Contact & Footer',
        label: 'Campus Address',
        value: 'Varale Campus, Talegaon Dabhade, Pune, Maharashtra',
      },
      {
        key: 'social_instagram',
        section: 'Social Media',
        label: 'Instagram URL',
        value: 'https://www.instagram.com/dypatil_varale/',
      },
      {
        key: 'social_facebook',
        section: 'Social Media',
        label: 'Facebook URL',
        value: 'https://www.facebook.com/drdypatilvaralecampus/',
      },
      {
        key: 'social_linkedin',
        section: 'Social Media',
        label: 'LinkedIn URL',
        value:
          'https://www.linkedin.com/company/dr-d-y-patil-college-of-engineering-and-innovation-talegaon-varale/',
      },
    ]

    const insertContent = db.prepare(`
      INSERT INTO website_content (key, section, label, value, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `)
    for (const item of initialContent) {
      insertContent.run(item.key, item.section, item.label, item.value, now)
    }
  }
}
