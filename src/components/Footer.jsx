import { Link } from 'react-router-dom'
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react'

const CAMPUS_MAP_LINK = 'https://share.google/CGZGXhjunEuwtbvQH'

function InstagramIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

function FacebookIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

function LinkedInIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

export default function Footer() {
  return (
    <footer id="contact" className="bg-[#1E2052] text-slate-200 border-t-4 border-[#DF292E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Find Our Campus — Google Maps Section & Social Media */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Find Our Campus
            </h3>
            <a
              href={CAMPUS_MAP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Dr. D. Y. Patil Educational Federation campus location in Google Maps"
              className="group block relative rounded-xl overflow-hidden border border-white/20 shadow-md hover:border-[#DF292E] transition-colors duration-250"
            >
              <iframe
                title="Dr. D. Y. Patil Educational Federation Campus Location"
                src="https://maps.google.com/maps?q=Dr.+D.+Y.+Patil+College+of+Engineering+%26+Innovation,+Varale,+Talegaon+Dabhade,+Pune&t=&z=15&ie=UTF8&iwloc=&output=embed"
                className="w-full h-40 border-0 pointer-events-none"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <span className="absolute inset-0 bg-[#1E2052]/10 group-hover:bg-[#1E2052]/0 transition-colors duration-250" />
            </a>
            <a
              href={CAMPUS_MAP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 hover:text-white transition-colors duration-200 underline-offset-2 hover:underline"
            >
              <span>View Location on Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#DF292E]" />
            </a>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://www.instagram.com/dypatil_varale/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow D. Y. Patil Educational Federation on Instagram"
                title="Instagram"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#DF292E] hover:-translate-y-0.5 flex items-center justify-center transition-all duration-250"
              >
                <InstagramIcon className="w-4 h-4 text-white" />
              </a>
              <a
                href="https://www.facebook.com/drdypatilvaralecampus/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow D. Y. Patil Educational Federation on Facebook"
                title="Facebook"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#DF292E] hover:-translate-y-0.5 flex items-center justify-center transition-all duration-250"
              >
                <FacebookIcon className="w-4 h-4 text-white" />
              </a>
              <a
                href="https://www.linkedin.com/company/dr-d-y-patil-college-of-engineering-and-innovation-talegaon-varale/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow D. Y. Patil Educational Federation on LinkedIn"
                title="LinkedIn"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#DF292E] hover:-translate-y-0.5 flex items-center justify-center transition-all duration-250"
              >
                <LinkedInIcon className="w-4 h-4 text-white" />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Quick Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white hover:translate-x-1 inline-block transition-all duration-200">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-white hover:translate-x-1 inline-block transition-all duration-200">
                  Events &amp; Activities
                </Link>
              </li>
              <li>
                <Link to="/corporate-relations" className="hover:text-white hover:translate-x-1 inline-block transition-all duration-200">
                  Corporate Relations
                </Link>
              </li>
              <li>
                <Link to="/careers" className="hover:text-white hover:translate-x-1 inline-block transition-all duration-200">
                  Careers &amp; Vacancies
                </Link>
              </li>
              <li>
                <Link
                  to="/careers?category=Teaching%20%2F%20Faculty%20Positions"
                  className="hover:text-white hover:translate-x-1 inline-block transition-all duration-200"
                >
                  Faculty Positions
                </Link>
              </li>
            </ul>
          </div>

          {/* Our Institutions */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Our Institutions
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="https://www.dypcoei.edu.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-2 hover:text-white transition-colors duration-200"
                >
                  <ExternalLink className="w-4 h-4 mt-0.5 shrink-0 text-[#DF292E] group-hover:translate-x-0.5 transition-transform" />
                  <span>Dr. D. Y. Patil College of Engineering &amp; Innovation (DYPCOEI)</span>
                </a>
              </li>
              <li>
                <a
                  href="https://dypimed.edu.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-2 hover:text-white transition-colors duration-200"
                >
                  <ExternalLink className="w-4 h-4 mt-0.5 shrink-0 text-[#DF292E] group-hover:translate-x-0.5 transition-transform" />
                  <span>
                    Dr. D. Y. Patil Institute of Management and Entrepreneur Development (DYPIMED)
                  </span>
                </a>
              </li>
            </ul>
          </div>

          {/* HR Department Contact & Find Our Campus Map */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              HR Department Contact
            </h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#DF292E]" />
                <span>Varale Campus, Talegaon Dabhade, Pune, Maharashtra</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 mt-0.5 shrink-0 text-[#DF292E]" />
                <a
                  href="mailto:hr@dypatilef.com"
                  className="hover:text-white transition-colors duration-200 underline-offset-2 hover:underline"
                >
                  hr@dypatilef.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 mt-0.5 shrink-0 text-[#DF292E]" />
                <span>HR &amp; Corporate Relations Office</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="space-y-1">
            <p>&copy; Dr. D. Y. Patil Educational Federation, Pune</p>
            <p>
              Designed by &ndash;{' '}
              <a
                href="https://dypcoeiincubationcentre.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-white underline-offset-2 hover:underline transition-colors duration-200"
              >
                DPYCOEI Incubation Centre
              </a>
            </p>
          </div>
          <p className="text-slate-300">
            Official HR &amp; Corporate Relations Portal •{' '}
            <a href="mailto:hr@dypatilef.com" className="hover:text-white underline-offset-2 hover:underline">
              hr@dypatilef.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
