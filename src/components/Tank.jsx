import { useId } from 'react';

/** Cylindrical storage tank with an animated water level (percent 0-100). */
export default function Tank({ percent, large = false, scenery = false }) {
  const id = useId();
  const p = Math.max(0, Math.min(100, percent));
  const top = 40 + (1 - p / 100) * 130; // water surface y
  return (
    <svg className={large ? 'tank tank-lg' : 'tank'} viewBox="0 0 320 230" role="img" aria-label={`កម្រិតទឹក ${p}%`}>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#35b8ff" />
          <stop offset="1" stopColor="#0a63d1" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c4ccd8" />
          <stop offset=".25" stopColor="#f6f8fb" />
          <stop offset=".7" stopColor="#e3e8ef" />
          <stop offset="1" stopColor="#aab4c3" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d="M70 40 H250 V178 C250 190 70 190 70 178Z" />
        </clipPath>
      </defs>

      {scenery && (
        <g>
          {[[22, 112, 26], [58, 96, 30], [292, 118, 24], [262, 100, 28]].map(([x, y, r], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill="#4aa85a" />
              <circle cx={x - r / 2} cy={y + r / 2} r={r * 0.65} fill="#5dbb6c" />
              <circle cx={x + r / 2} cy={y + r / 2.4} r={r * 0.7} fill="#3f9a4f" />
            </g>
          ))}
          <ellipse cx="160" cy="210" rx="150" ry="8" fill="#6bbf6f" opacity=".55" />
        </g>
      )}

      {/* base */}
      <ellipse cx="160" cy="208" rx="125" ry="14" fill="#cfd6e1" />
      <ellipse cx="160" cy="203" rx="118" ry="11" fill="#e6eaf1" />

      {/* ladder */}
      <g stroke="#7f8da3" strokeWidth="3" fill="none">
        <path d="M44 44V196M60 44V196" />
        {Array.from({ length: 12 }).map((_, i) => (
          <path key={i} d={`M44 ${58 + i * 12}H60`} strokeWidth="2" />
        ))}
      </g>

      {/* body */}
      <path d="M70 40 H250 V178 C250 192 70 192 70 178Z" fill={`url(#${id}s)`} stroke="#9aa6b8" />
      {/* window with water */}
      <g clipPath={`url(#${id}c)`}>
        <rect x="82" y="40" width="156" height="150" fill="#eaf3fb" />
        <rect x="82" y={top} width="156" height="190" fill={`url(#${id}w)`} className="tank-water" />
        <path className="tank-wave" fill="#7fd3ff" fillOpacity=".55"
          d={`M82 ${top} q 13 -7 26 0 t 26 0 t 26 0 t 26 0 t 26 0 t 26 0 V${top + 8} H82Z`} />
      </g>
      <rect x="82" y="40" width="156" height="141" fill="none" stroke="#fff" strokeOpacity=".6" rx="4" />

      {/* roof + rail */}
      <ellipse cx="160" cy="40" rx="92" ry="12" fill="#f4f6fa" stroke="#9aa6b8" />
      <g stroke="#8d9bb0" strokeWidth="2" fill="none">
        <ellipse cx="160" cy="30" rx="92" ry="11" />
        {Array.from({ length: 10 }).map((_, i) => (
          <path key={i} d={`M${72 + i * 19.5} 31V40`} />
        ))}
      </g>

      {/* pipes */}
      <g>
        <rect x="6" y="150" width="70" height="16" rx="8" fill="#1e86e8" />
        <rect x="6" y="150" width="70" height="6" rx="3" fill="#6fc2ff" opacity=".7" />
        <rect x="0" y="144" width="12" height="28" rx="4" fill="#0b62c4" />
        <rect x="244" y="172" width="64" height="14" rx="7" fill="#1e86e8" />
        <rect x="300" y="166" width="12" height="26" rx="4" fill="#0b62c4" />
      </g>

      <text x="160" y={Math.min(top + 62, 150)} textAnchor="middle" className="tank-text">{p}%</text>
    </svg>
  );
}
