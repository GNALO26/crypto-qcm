export function LogoMark({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="CryptoQCM"
      focusable="false"
    >
      <rect width="64" height="64" rx="14" fill="#0b1f3a" />
      <path
        d="M32 10.5l15.5 5.2v12.1c0 10.8-6.6 19.2-15.5 22.7-8.9-3.5-15.5-11.9-15.5-22.7V15.7L32 10.5z"
        fill="#ffffff"
      />
      <path
        d="M32 14.8l11.6 3.9v9.1c0 8.4-4.9 15.2-11.6 18.2-6.7-3-11.6-9.8-11.6-18.2v-9.1L32 14.8z"
        fill="#1d4ed8"
      />
      <circle cx="32" cy="27.6" r="4.3" fill="#ffffff" />
      <path d="M30.4 30.8h3.2l1.3 7.5h-5.8l1.3-7.5z" fill="#ffffff" />
    </svg>
  );
}

export default function Logo({ light = false, compact = false }) {
  return (
    <span className={`brand ${light ? 'brand-light' : ''}`}>
      <LogoMark size={compact ? 30 : 36} />
      <span className="brand-copy">
        <strong>CryptoQCM</strong>
        <small>ENEAM, L3 Informatique de gestion</small>
      </span>
    </span>
  );
}
