/** Decorative "photo" of the plant (bridge, railings, tanks, water) shown in the header's right side. */
export default function PlantBanner() {
  return (
    <div className="plant-banner" aria-hidden="true">
      <svg viewBox="0 0 520 80" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pb-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#dfeaf5" />
            <stop offset="1" stopColor="#9db9d6" />
          </linearGradient>
          <linearGradient id="pb-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4d86b8" />
            <stop offset="1" stopColor="#1d4f82" />
          </linearGradient>
        </defs>
        <rect width="520" height="80" fill="url(#pb-sky)" />
        {/* tank towers */}
        <g fill="#eef2f6" stroke="#9fb0c4">
          <rect x="300" y="0" width="22" height="46" />
          <rect x="380" y="0" width="16" height="40" />
          <rect x="450" y="0" width="26" height="50" />
        </g>
        {/* bridge deck */}
        <rect x="0" y="40" width="520" height="7" fill="#d9e2ec" />
        <rect x="0" y="47" width="520" height="4" fill="#8da2ba" />
        <g stroke="#f4f7fa" strokeWidth="1.6">
          <path d="M0 29H520M0 35H520" />
          {Array.from({ length: 52 }).map((_, i) => (
            <path key={i} d={`M${i * 10 + 4} 28V40`} />
          ))}
        </g>
        {/* pillars */}
        <g fill="#aebdce">
          {[60, 170, 280, 390, 500].map((x) => <rect key={x} x={x} y="51" width="8" height="22" />)}
        </g>
        {/* trees */}
        <g fill="#3f7d4a">
          <circle cx="470" cy="46" r="14" /><circle cx="494" cy="40" r="16" /><circle cx="515" cy="46" r="14" />
        </g>
        {/* water */}
        <rect y="62" width="520" height="18" fill="url(#pb-water)" />
        <g stroke="#9cc4e8" strokeOpacity=".5">
          <path d="M20 68H90M140 72H230M300 67H380M420 73H500" />
        </g>
      </svg>
    </div>
  );
}
