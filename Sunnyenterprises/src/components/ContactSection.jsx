import { Link } from 'react-router-dom';

export default function ContactSection() {
  return (
    <section id="contact" className="py-20 md:py-28 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="p-10 md:p-14 rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-700 to-slate-900 dark:from-blue-950 dark:via-slate-800 dark:to-gray-900 shadow-2xl">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Solve Your Water Pumping Needs?
          </h2>
          <p className="text-white/70 max-w-lg mx-auto mb-8 text-lg">
            Get in touch with our team for expert advice, custom solutions, or a
            free site assessment.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="mailto:info@sunnyenterprises.com"
              className="px-8 py-3.5 bg-white text-blue-900 font-semibold rounded-lg shadow-xl hover:bg-white/90 transition text-lg"
            >
              Contact Us
            </a>
            <Link
              to="/register"
              className="px-8 py-3.5 border-2 border-white/30 text-white font-semibold rounded-lg hover:bg-white/10 transition text-lg"
            >
              Create Account →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
