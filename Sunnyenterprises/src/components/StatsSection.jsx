const stats = [
  { value: '25+', label: 'Years Experience' },
  { value: '10,000+', label: 'Installations' },
  { value: '98%', label: 'Satisfaction Rate' },
  { value: '500+', label: 'Cities Served' },
];

export default function StatsSection() {
  return (
    <section className="py-16 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 dark:from-blue-950 dark:via-slate-900 dark:to-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-white mb-1">
                {s.value}
              </div>
              <div className="text-sm text-white/70 font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
