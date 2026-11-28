import { useId } from 'react';

export default function Logo({ size = 44 }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#7ae8ff" />
          <stop offset="0.55" stopColor="#1fa6f0" />
          <stop offset="1" stopColor="#0a63c9" />
        </linearGradient>
      </defs>
      <path d="M32 3C32 3 11 26 11 41a21 21 0 0 0 42 0C53 26 32 3 32 3Z" fill={`url(#${id})`} />
      <path d="M22 44c3 6 9 9 15 7" stroke="#fff" strokeOpacity=".85" strokeWidth="3" strokeLinecap="round" fill="none" />
      <ellipse cx="24" cy="30" rx="3" ry="6" fill="#fff" fillOpacity=".35" transform="rotate(20 24 30)" />
    </svg>
  );
}
