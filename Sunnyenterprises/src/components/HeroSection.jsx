import { Link } from 'react-router-dom';

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-sky-900 via-blue-800 to-indigo-900 dark:from-gray-900 dark:via-blue-950 dark:to-slate-900"
    >
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-cyan-400 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-400 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-xl rounded-full mb-8 shadow-2xl">
          <span className="text-4xl animate-float">☀️</span>
        </div>

        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6">
          Reliable{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-300">
            Water Pump
          </span>{' '}
          Solutions
        </h1>

        <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed">
          Powering agriculture, industry, and communities with cutting-edge pump technology.
          Trusted by thousands across India for over two decades.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="#products"
            className="px-8 py-3.5 bg-white text-blue-900 font-semibold rounded-lg shadow-xl hover:bg-white/90 transition text-lg"
          >
            Explore Products
          </a>
          <Link
            to="/register"
            className="px-8 py-3.5 border-2 border-white/30 text-white font-semibold rounded-lg hover:bg-white/10 transition text-lg"
          >
            Create Account →
          </Link>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-full h-auto">
          <path
            d="M0,60 C240,120 480,0 720,60 C960,120 1200,0 1440,60 L1440,120 L0,120 Z"
            className="text-white dark:text-gray-900 fill-current"
          />
          <path
            d="M0,80 C240,110 480,50 720,80 C960,110 1200,50 1440,80 L1440,120 L0,120 Z"
            className="text-white/60 dark:text-gray-900/60 fill-current"
          />
        </svg>
      </div>
    </section>
  );
}
