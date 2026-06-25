import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function CursorGlow() {
  const { isDark } = useTheme();
  const glowRef = useRef(null);
  const posRef = useRef({ x: -200, y: -200 });

  useEffect(() => {
    let rafId;
    const handleMouseMove = (e) => {
      posRef.current = { x: e.clientX, y: e.clientY };
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        if (glowRef.current) {
          const { x, y } = posRef.current;
          glowRef.current.style.transform = `translate(${x - 300}px, ${y - 300}px)`;
        }
        rafId = null;
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      className="fixed top-0 left-0 pointer-events-none z-[9999] rounded-full"
      style={{
        width: 600,
        height: 600,
        background: `radial-gradient(circle, ${isDark ? 'rgba(96, 165, 250, 0.12)' : 'rgba(59, 130, 246, 0.06)'}, transparent 70%)`,
        transition: 'transform 0.08s linear',
        willChange: 'transform',
      }}
    />
  );
}
