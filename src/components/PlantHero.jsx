/** Illustrated water-treatment plant (clarifier tank, blue-roof building) for the login hero. */
export default function PlantHero() {
  return (
    <svg className="plant-hero" viewBox="0 0 880 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="ph-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f8fdc" />
          <stop offset=".6" stopColor="#8cc3f0" />
          <stop offset="1" stopColor="#d6eafb" />
        </linearGradient>
        <linearGradient id="ph-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4fb3b8" />
          <stop offset="1" stopColor="#1f7c92" />
        </linearGradient>
        <linearGradient id="ph-roof" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1d5fd1" />
          <stop offset="1" stopColor="#2f86ee" />
        </linearGradient>
        <linearGradient id="ph-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f6f9" />
          <stop offset="1" stopColor="#cfd6df" />
        </linearGradient>
      </defs>
      <rect width="880" height="660" fill="url(#ph-sky)" />
      {/* clouds */}
      <g fill="#fff" opacity=".85">
        <ellipse cx="620" cy="70" rx="120" ry="26" /><ellipse cx="700" cy="52" rx="90" ry="24" />
        <ellipse cx="760" cy="150" rx="110" ry="22" /><ellipse cx="420" cy="40" rx="80" ry="16" />
        <ellipse cx="200" cy="110" rx="90" ry="16" opacity=".6" />
      </g>
      {/* trees behind */}
      <g fill="#2f7a4f">
        {[330, 380, 430, 480, 530, 580, 620].map((x, i) => (
          <ellipse key={x} cx={x} cy={330 + (i % 2) * 8} rx="42" ry="46" />
        ))}
      </g>
      <g fill="#3c9163" opacity=".8">
        {[355, 455, 555].map((x) => <ellipse key={x} cx={x} cy="318" rx="34" ry="36" />)}
      </g>
      {/* building */}
      <g>
        <polygon points="560,250 880,150 880,220 560,300" fill="url(#ph-roof)" />
        <polygon points="560,300 880,220 880,236 560,316" fill="#174fb3" />
        <rect x="570" y="300" width="310" height="170" fill="url(#ph-wall)" />
        <rect x="690" y="330" width="120" height="110" fill="#2b4a73" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={696 + i * 28} y="336" width="22" height="98" fill="#6fa5d6" opacity=".85" />
          </g>
        ))}
        {[0, 1, 2].map((i) => <rect key={i} x={590 + i * 30} y="330" width="20" height="26" fill="#6b86a8" />)}
        <rect x="830" y="330" width="40" height="100" fill="#3b5f8b" />
      </g>
      {/* light pole + small control hut */}
      <g stroke="#6c7a8c" strokeWidth="3"><path d="M500 210V330" /><path d="M492 210h16" /></g>
      <rect x="430" y="316" width="60" height="64" fill="#e9eef3" />
      <rect x="440" y="326" width="40" height="22" fill="#4c6f9a" />
      {/* clarifier tank */}
      <ellipse cx="500" cy="548" rx="470" ry="96" fill="#aeb8c2" />
      <ellipse cx="500" cy="528" rx="450" ry="84" fill="#d7dde3" />
      <ellipse cx="500" cy="528" rx="420" ry="70" fill="url(#ph-water)" />
      <ellipse cx="500" cy="520" rx="380" ry="52" fill="#58bfc1" opacity=".45" />
      {/* walkway */}
      <g>
        <rect x="140" y="506" width="370" height="12" fill="#c5ccd4" transform="rotate(-6 140 506)" />
        <rect x="330" y="478" width="26" height="62" fill="#dfe4e9" />
        <circle cx="343" cy="470" r="20" fill="#e9eef3" stroke="#aeb8c2" strokeWidth="3" />
        <path d="M140 480h360M140 492h360" stroke="#eef2f6" strokeWidth="3" transform="rotate(-6 140 486)" />
      </g>
      {/* tank rim railing */}
      <path d="M60 470q440 -120 880 0" stroke="#e8edf1" strokeWidth="4" fill="none" opacity=".9" />
      <rect y="560" width="880" height="100" fill="#cfd6dd" />
      <rect y="560" width="880" height="12" fill="#e4e9ee" />
    </svg>
  );
}
