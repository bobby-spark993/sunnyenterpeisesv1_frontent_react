export default function Brand({ variant = 'navbar', subtitle = '', className = '' }) {
  if (variant === 'navbar') {
    return (
      <div className="flex items-center gap-3">
        <img src="/logo.jpeg" alt="SunnyEnterprises" className="w-10 h-10 rounded-full object-cover shadow-lg shadow-black/30 ring-1 ring-gray-300 dark:ring-white/10" />
        <span className={`text-xl font-bold uppercase ${className}`}>
          SunnyEnterprises
        </span>
      </div>
    );
  }

  return (
    <div className="text-center mb-8">
      <img src="/logo.jpeg" alt="SunnyEnterprises" className="inline-flex w-16 h-16 rounded-full object-cover shadow-lg shadow-black/30 ring-1 ring-gray-300 dark:ring-white/10 mb-4" />
      <h1
        className="text-3xl font-bold text-gray-800 dark:text-white"
        style={{ textShadow: '0 2px 4px rgba(0,0,0,0.15), 0 4px 8px rgba(0,0,0,0.1)' }}
      >
        SunnyEnterprises
      </h1>
      {subtitle && (
        <p className="text-gray-500 dark:text-white/60 mt-1">{subtitle}</p>
      )}
    </div>
  );
}
