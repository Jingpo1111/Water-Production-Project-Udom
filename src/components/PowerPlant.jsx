/** Decorative pylon + plant + trees illustration for the energy page. */
export default function PowerPlant() {
  return (
    <svg className="power-illu" preserveAspectRatio="xMidYMax slice" viewBox="0 0 520 230" role="img" aria-label="ภាពរោងចក្រ និងបង្គោលភ្លើង">
      <defs>
        <linearGradient id="pp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9f4fd" />
          <stop offset="1" stopColor="#f8fbff" />
        </linearGradient>
      </defs>
      <rect width="520" height="230" fill="url(#pp-sky)" />
      <g fill="#dcebf8">
        <ellipse cx="150" cy="70" rx="90" ry="34" />
        <ellipse cx="260" cy="48" rx="70" ry="28" />
        <ellipse cx="420" cy="80" rx="90" ry="36" />
      </g>

      {/* ground */}
      <path d="M0 196 H520 V230 H0Z" fill="#4fae5a" />
      <path d="M0 206 H520 V230 H0Z" fill="#3c9a49" />

      {/* trees */}
      {[[40, 150], [92, 164], [448, 154], [492, 168]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 3} y={y + 22} width="6" height="26" fill="#7a5a3a" />
          <circle cx={x} cy={y + 10} r="24" fill="#3fa456" />
          <circle cx={x - 12} cy={y + 22} r="15" fill="#4fb867" />
          <circle cx={x + 13} cy={y + 20} r="16" fill="#379a4e" />
        </g>
      ))}

      {/* pylon */}
      <g stroke="#2a63b0" strokeWidth="4" fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d="M118 196 L148 54 L178 196" />
        <path d="M128 150 H168 M133 128 H163 M138 100 H158" />
        <path d="M128 150 L168 196 M168 150 L128 196 M133 128 L163 150 M163 128 L133 150" strokeWidth="2.5" />
        <path d="M82 70 H214 M100 96 H196" />
        <path d="M148 54 V36" />
      </g>
      <g stroke="#2a63b0" strokeWidth="2" fill="none">
        <path d="M82 70 Q82 82 82 86 M214 70 V86 M100 96 V110 M196 96 V110" />
        <path d="M214 86 Q330 130 430 112" opacity=".7" />
        <path d="M196 110 Q310 150 430 130" opacity=".7" />
      </g>
      <circle cx="148" cy="118" r="22" fill="#1d8ff0" />
      <path d="M152 104 l-12 17 h9 l-4 14 14-19 h-9z" fill="#fff" />

      {/* plant building */}
      <g>
        <rect x="236" y="130" width="190" height="66" fill="#f4f8fc" stroke="#c6d3e2" />
        <rect x="262" y="104" width="116" height="30" fill="#e9f0f8" stroke="#c6d3e2" />
        <rect x="266" y="108" width="108" height="6" fill="#3f8ee0" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={248 + i * 44} y="150" width="30" height="22" fill="#2f78d2" />
        ))}
        {[0, 1, 2].map((i) => (
          <rect key={i} x={280 + i * 34} y="118" width="22" height="10" fill="#2f78d2" opacity=".85" />
        ))}
        <rect x="426" y="168" width="60" height="12" rx="6" fill="#2a8fe6" />
        <rect x="420" y="162" width="12" height="24" rx="3" fill="#1b66bd" />
      </g>
    </svg>
  );
}
