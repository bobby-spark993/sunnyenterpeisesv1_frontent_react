const categories = [
  {
    title: 'Water Supply',
    icon: '🚰',
    items: [
      { name: 'Submersible Pumps', emoji: '🔄', desc: 'Deep well pumping solutions for residential, commercial, and municipal water supply.' },
      { name: 'Centrifugal Pumps', emoji: '⚙️', desc: 'High-flow pumps ideal for water transfer, boosting, and circulation applications.' },
      { name: 'Pressure Booster Systems', emoji: '📈', desc: 'Automatic pressure maintenance systems for multi-story buildings and complexes.' },
      { name: 'Jet Pumps', emoji: '🌊', desc: 'Versatile shallow-well pumps for domestic water supply and small-scale irrigation.' },
    ],
  },
  {
    title: 'Agricultural',
    icon: '🌱',
    items: [
      { name: 'Solar Water Pumps', emoji: '☀️', desc: 'Eco-friendly solar-powered pumping solutions for off-grid agricultural needs.' },
      { name: 'Drip Irrigation Pumps', emoji: '💧', desc: 'Precision low-flow pumps designed for efficient drip irrigation systems.' },
      { name: 'Sprinkler Pumps', emoji: '⛲', desc: 'Medium-to-high pressure pumps for overhead and rotary sprinkler systems.' },
      { name: 'Monobloc Pumps', emoji: '🔩', desc: 'Compact, reliable pumps for small farms and garden irrigation applications.' },
    ],
  },
  {
    title: 'Industrial',
    icon: '🏭',
    items: [
      { name: 'Chemical Process Pumps', emoji: '🧪', desc: 'Corrosion-resistant pumps for handling acids, alkalis, and chemical fluids.' },
      { name: 'Slurry Pumps', emoji: '🪨', desc: 'Heavy-duty pumps designed for abrasive slurries, mining tailings, and dredging.' },
      { name: 'Multi-Stage Pumps', emoji: '📐', desc: 'High-pressure pumps for boiler feed, reverse osmosis, and pressure boosting.' },
      { name: 'Sewage & Effluent Pumps', emoji: '♻️', desc: 'Robust pumps for wastewater treatment, drainage, and effluent management.' },
    ],
  },
  {
    title: 'Specialty',
    icon: '⭐',
    items: [
      { name: 'Deep Well Turbine Pumps', emoji: '🛢️', desc: 'Vertical turbine pumps for deep borewells and high-capacity water extraction.' },
      { name: 'Fire Fighting Pumps', emoji: '🚒', desc: 'UL-listed fire pump sets for sprinkler systems and emergency water supply.' },
      { name: 'Self-Priming Pumps', emoji: '🔄', desc: 'Automatic priming pumps for intermittent suction lift applications.' },
      { name: 'VFD Drive Systems', emoji: '🎛️', desc: 'Variable frequency drive pump controllers for energy-optimized operation.' },
    ],
  },
];

export default function ProductsSection() {
  return (
    <section id="products" className="py-20 md:py-28 bg-white dark:bg-gray-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Our Product Range
          </h2>
          <p className="text-gray-500 dark:text-white/60 max-w-2xl mx-auto">
            Over 40+ pump models across 16 categories — engineered for performance,
            built to last.
          </p>
        </div>

        {categories.map((cat) => (
          <div key={cat.title} className="mb-14 last:mb-0">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">{cat.icon}</span>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {cat.title}
              </h3>
              <div className="flex-1 h-px bg-gray-200 dark:bg-white/10" />
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {cat.items.map((item) => (
                <div
                  key={item.name}
                  className="group p-5 rounded-xl bg-gray-50 hover:bg-white hover:shadow-lg dark:bg-white/[0.04] dark:backdrop-blur-md dark:border dark:border-white/[0.06] dark:hover:bg-white/[0.08] dark:hover:border-white/20 transition"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xl">{item.emoji}</span>
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm leading-tight">
                      {item.name}
                    </h4>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-white/50 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
