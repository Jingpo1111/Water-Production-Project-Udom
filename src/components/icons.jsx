export function Faucet({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
      <rect x="20" y="4" width="14" height="5" rx="2.5" />
      <rect x="25" y="8" width="4" height="8" />
      <path d="M6 18a4 4 0 0 1 4-4h24a6 6 0 0 1 6 6v6h-8v-3H16v5a6 6 0 0 1-6 6H6z" />
      <path d="M36 32c0 0-4 5-4 8a4 4 0 0 0 8 0c0-3-4-8-4-8z" />
    </svg>
  );
}

export function PieIcon({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
      <path d="M21 6.5A18 18 0 1 0 41.5 27H21z" />
      <path d="M27 4.5V21h16.5A18 18 0 0 0 27 4.5z" />
    </svg>
  );
}

export function PipeArt() {
  return (
    <svg className="pipe-art" viewBox="0 0 120 100" aria-hidden="true">
      <defs>
        <linearGradient id="pipeg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5fb6f5" />
          <stop offset=".5" stopColor="#a9dcff" />
          <stop offset="1" stopColor="#3b97e6" />
        </linearGradient>
        <linearGradient id="pipeh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9dcff" />
          <stop offset="1" stopColor="#2f86dc" />
        </linearGradient>
      </defs>
      <rect x="2" y="56" width="20" height="46" fill="url(#pipeg)" />
      <rect x="0" y="52" width="26" height="9" rx="3" fill="#2f86dc" />
      <path d="M2 56 V44 a14 14 0 0 1 14-14 H120 V50 H34 V56Z" fill="url(#pipeh)" transform="translate(0 4)" />
      <rect x="70" y="26" width="14" height="14" fill="#2f86dc" />
      <rect x="62" y="16" width="30" height="8" rx="4" fill="#1e6fcf" />
      <rect x="74" y="22" width="6" height="8" fill="#1e6fcf" />
    </svg>
  );
}
