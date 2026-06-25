const droplets = [
  { left: '8%', size: 4, dur: 7, delay: 0 },
  { left: '20%', size: 3, dur: 9, delay: 1.2 },
  { left: '35%', size: 5, dur: 6, delay: 0.5 },
  { left: '50%', size: 2, dur: 8, delay: 2 },
  { left: '62%', size: 4, dur: 7.5, delay: 0.8 },
  { left: '75%', size: 3, dur: 10, delay: 1.5 },
  { left: '88%', size: 5, dur: 6.5, delay: 0.3 },
  { left: '15%', size: 3, dur: 8.5, delay: 3 },
  { left: '45%', size: 2, dur: 9.5, delay: 1.8 },
  { left: '70%', size: 4, dur: 7, delay: 2.5 },
  { left: '92%', size: 3, dur: 8, delay: 0.7 },
  { left: '55%', size: 2, dur: 11, delay: 3.5 },
];

const sprinklers = [
  { left: '15%', sx: -60, sy: -220, dur: 2.5, delay: 0 },
  { left: '15%', sx: -90, sy: -180, dur: 3, delay: 0.4 },
  { left: '15%', sx: -40, sy: -260, dur: 2.2, delay: 0.8 },
  { left: '15%', sx: -110, sy: -150, dur: 3.2, delay: 1.2 },
  { left: '85%', sx: 60, sy: -220, dur: 2.5, delay: 0.2 },
  { left: '85%', sx: 90, sy: -180, dur: 3, delay: 0.6 },
  { left: '85%', sx: 40, sy: -260, dur: 2.2, delay: 1 },
  { left: '85%', sx: 110, sy: -150, dur: 3.2, delay: 1.4 },
  { left: '50%', sx: -50, sy: -200, dur: 2.8, delay: 0.5 },
  { left: '50%', sx: 50, sy: -200, dur: 2.8, delay: 0.9 },
  { left: '50%', sx: -80, sy: -160, dur: 3, delay: 1.3 },
  { left: '50%', sx: 80, sy: -160, dur: 3, delay: 1.7 },
];

const ripples = [
  { left: '25%', bottom: '15%', dur: 3.5, delay: 0 },
  { left: '70%', bottom: '25%', dur: 4, delay: 1.5 },
  { left: '50%', bottom: '10%', dur: 3, delay: 3 },
];

export default function WaterAnimation() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {droplets.map((d, i) => (
        <div
          key={`d-${i}`}
          className="absolute bottom-0 rounded-full animate-droplet"
          style={{
            left: d.left,
            width: d.size,
            height: d.size,
            background: 'radial-gradient(circle, rgba(34,211,238,0.7), rgba(56,189,248,0.3))',
            boxShadow: '0 0 6px rgba(34,211,238,0.4), 0 0 15px rgba(56,189,248,0.2)',
            '--dur': `${d.dur}s`,
            '--delay': `${d.delay}s`,
          }}
        />
      ))}

      {sprinklers.map((s, i) => (
        <div
          key={`s-${i}`}
          className="absolute bottom-0 rounded-full animate-sprinkle"
          style={{
            left: s.left,
            width: 3,
            height: 3,
            background: 'radial-gradient(circle, rgba(34,211,238,0.9), rgba(56,189,248,0.4))',
            boxShadow: '0 0 4px rgba(34,211,238,0.6), 0 0 10px rgba(56,189,248,0.3)',
            '--sx': `${s.sx}px`,
            '--sy': `${s.sy}px`,
            '--dur': `${s.dur}s`,
            '--delay': `${s.delay}s`,
          }}
        />
      ))}

      {ripples.map((r, i) => (
        <div
          key={`r-${i}`}
          className="absolute rounded-full border-2 animate-ripple"
          style={{
            left: r.left,
            bottom: r.bottom,
            width: 30,
            height: 30,
            borderColor: 'rgba(34,211,238,0.4)',
            boxShadow: '0 0 8px rgba(34,211,238,0.15)',
            '--dur': `${r.dur}s`,
            '--delay': `${r.delay}s`,
          }}
        />
      ))}

      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-cyan-500/5 to-transparent" />
    </div>
  );
}
