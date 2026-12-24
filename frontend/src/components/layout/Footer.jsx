import {
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  BriefcaseBusiness,
  Camera,
  Code2,
  Play,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const quickLinks = [
  { to: '/', label: 'Home' },
  { to: '/courses', label: 'Courses' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
]

const categories = [
  { to: '/courses/development', label: 'Development' },
  { to: '/courses/business', label: 'Business' },
  { to: '/courses/design', label: 'Design' },
  { to: '/courses/marketing', label: 'Marketing' },
]

const socialLinks = [
  { href: 'https://www.linkedin.com', label: 'LinkedIn', icon: BriefcaseBusiness },
  { href: 'https://www.instagram.com', label: 'Instagram', icon: Camera },
  { href: 'https://www.youtube.com', label: 'YouTube', icon: Play },
  { href: 'https://github.com', label: 'GitHub', icon: Code2 },
]

const copyrightYear = new Date().getFullYear()

function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <section>
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <span className="grid size-10 place-items-center rounded-xl bg-brand-600 text-white">
              <GraduationCap size={22} aria-hidden="true" />
            </span>
            EduManage
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-600">
            EduManage helps learners, teachers, and administrators manage modern
            education and online learning experiences in one professional platform.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {socialLinks.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-500 transition-all duration-200 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
              >
                <Icon size={17} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>

        <nav aria-label="Footer quick links">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
            Quick Links
          </h2>
          <ul className="mt-4 space-y-3">
            {quickLinks.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-slate-600 transition-colors hover:text-brand-700"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Course categories">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
            Course Categories
          </h2>
          <ul className="mt-4 space-y-3">
            {categories.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-slate-600 transition-colors hover:text-brand-700"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <address className="not-italic">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
            Contact
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-3">
              <MapPin size={17} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
              <span>Online Education Platform</span>
            </li>
            <li>
              <a
                href="mailto:info@edumanage.com"
                className="flex items-start gap-3 transition-colors hover:text-brand-700"
              >
                <Mail size={17} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
                <span>info@edumanage.com</span>
              </a>
            </li>
            <li>
              <a
                href="tel:+10000000000"
                className="flex items-start gap-3 transition-colors hover:text-brand-700"
              >
                <Phone size={17} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
                <span>+1 (000) 000-0000</span>
              </a>
            </li>
          </ul>
        </address>
      </div>

      <div className="border-t border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-center text-sm text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between md:text-left lg:px-8">
          <p>© {copyrightYear} EduManage. All rights reserved.</p>
          <div className="flex justify-center gap-5 md:justify-end">
            <Link to="/privacy" className="hover:text-brand-700">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-brand-700">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
