import { Link } from 'react-router-dom';

const quickLinks = [
  { label: 'Home', href: '#hero' },
  { label: 'Products', href: '#products' },
  { label: 'Services', href: '#features' },
  { label: 'Contact', href: '#contact' },
];

const services = [
  'Installation & Commissioning',
  'Repair & Maintenance',
  'System Design & Consulting',
  'Spare Parts Supply',
];

export default function Footer() {
  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-white/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="/logo.jpeg" alt="SunnyEnterprises" className="w-10 h-10 rounded-full object-cover ring-1 ring-white/10" />
              <span className="text-lg font-bold text-white">SunnyEnterprises</span>
            </div>
            <p className="text-sm leading-relaxed">
              India&apos;s trusted water pump manufacturer and service provider since 1998.
              Delivering reliable pumping solutions across agriculture, industry, and
              residential sectors.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="hover:text-blue-400 transition"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <Link to="/login" className="hover:text-blue-400 transition">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-blue-400 transition">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Our Services</h4>
            <ul className="space-y-2 text-sm">
              {services.map((s) => (
                <li key={s} className="hover:text-blue-400 transition cursor-default">
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-0.5">📍</span>
                <span>
                  42, Industrial Area,<br />
                  Bangalore, Karnataka 560001
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span>📞</span>
                <a href="tel:+919800000000" className="hover:text-blue-400 transition">
                  +91 98000 00000
                </a>
              </li>
              <li className="flex items-center gap-2">
                <span>✉️</span>
                <a href="mailto:info@sunnyenterprises.com" className="hover:text-blue-400 transition">
                  info@sunnyenterprises.com
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <p>&copy; {new Date().getFullYear()} SunnyEnterprises. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
