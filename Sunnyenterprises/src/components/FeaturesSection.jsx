const features = [
  {
    icon: '🏭',
    title: 'Industrial Pumps',
    desc: 'Heavy-duty pumping solutions for manufacturing, processing plants, and industrial facilities with high-efficiency motors.',
  },
  {
    icon: '🌱',
    title: 'Agricultural Irrigation',
    desc: 'Complete irrigation systems including drip, sprinkler, and flood irrigation pumps designed for optimal water distribution.',
  },
  {
    icon: '🔧',
    title: 'Maintenance & Service',
    desc: 'Comprehensive maintenance, repair, and overhaul services with certified technicians and genuine spare parts.',
  },
  {
    icon: '📊',
    title: 'Smart Monitoring',
    desc: 'IoT-enabled pump monitoring systems with real-time performance tracking, predictive maintenance alerts, and remote control.',
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-20 md:py-28 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Comprehensive Pump Solutions
          </h2>
          <p className="text-gray-500 dark:text-white/60 max-w-2xl mx-auto">
            From industrial-grade systems to smart agricultural solutions — we deliver
            reliability, efficiency, and innovation.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="group p-6 rounded-2xl bg-white shadow-md hover:shadow-xl dark:bg-white/[0.06] dark:backdrop-blur-xl dark:border dark:border-white/10 dark:hover:bg-white/[0.1] transition"
            >
              <div className="w-14 h-14 rounded-xl bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center text-2xl mb-5 group-hover:scale-110 transition">
                {f.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {f.title}
              </h3>
              <p className="text-sm text-gray-500 dark:text-white/60 leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
