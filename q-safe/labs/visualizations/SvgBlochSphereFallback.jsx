import React from 'react';

/**
 * 2D Isometric Bloch Sphere SVG Fallback
 * Provides high-contrast, accessible static/reduced-motion representation
 */
export function SvgBlochSphereFallback({ x = 0, y = 0, z = 1 }) {
  const radius = 100;
  const cx = 150;
  const cy = 150;

  // Scale vector to SVG radius
  const vx = radius * x;
  const vy = radius * y;
  const vz = radius * z;

  // Isometric projection
  const screenX = cx + vx * 0.866 - vy * 0.5;
  const screenY = cy - vz * 0.85 + (vx * 0.5 + vy * 0.866) * 0.35;

  return (
    <div className="w-full h-80 sm:h-96 rounded-sm bg-[#080A0F]/95 border border-white/10 flex flex-col items-center justify-center p-4 relative">
      <svg width="280" height="280" viewBox="0 0 300 300" className="overflow-visible select-none">
        {/* Outer sphere boundary */}
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke="rgba(0, 229, 255, 0.25)" strokeWidth="1.5" />

        {/* Equator */}
        <ellipse cx={cx} cy={cy} rx={radius} ry={32} fill="none" stroke="rgba(120, 86, 255, 0.4)" strokeDasharray="3 3" />

        {/* Meridian */}
        <ellipse cx={cx} cy={cy} rx={32} ry={radius} fill="none" stroke="rgba(0, 229, 255, 0.2)" strokeDasharray="3 3" />

        {/* Z-Axis */}
        <line x1={cx} y1={30} x2={cx} y2={270} stroke="rgba(255, 255, 255, 0.25)" strokeWidth="1.5" />
        <text x={cx} y={20} textAnchor="middle" fill="#00D9FF" fontSize="11" fontFamily="monospace">|0⟩ (Z+)</text>
        <text x={cx} y={290} textAnchor="middle" fill="#D4AF37" fontSize="11" fontFamily="monospace">|1⟩ (Z-)</text>

        {/* X-Axis */}
        <line x1={60} y1={205} x2={240} y2={95} stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1" />
        <text x={50} y={215} textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">|+⟩</text>

        {/* Origin */}
        <circle cx={cx} cy={cy} r={3} fill="#94A3B8" />

        {/* State Vector Arrow */}
        <line
          x1={cx}
          y1={cy}
          x2={screenX}
          y2={screenY}
          stroke="#00D9FF"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx={screenX} cy={screenY} r={5} fill="#00D9FF" />
      </svg>

      <div className="absolute bottom-3 text-center text-[11px] font-mono text-[#94A3B8]/80">
        Accessible Isometric 2D Fallback Mode
      </div>
    </div>
  );
}
