export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="treeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#44c28b" />
          <stop offset="100%" stopColor="#0e5a3c" />
        </linearGradient>
      </defs>
      <path d="M24 6l8.5 12h-5.2l7.2 11h-5.7l8.2 12.5H11L19.2 29h-5.7l7.2-11h-5.2L24 6z" fill="url(#treeGrad)" />
      <rect x="21.2" y="41" width="5.6" height="4.4" rx="1" fill="#7a4a24" />
      <circle cx="24" cy="5.5" r="3.2" fill="#ffe08a" />
      <circle cx="18.5" cy="25" r="1.5" fill="#ff6b6b" />
      <circle cx="29" cy="33" r="1.5" fill="#7fd8ff" />
      <circle cx="22" cy="38" r="1.3" fill="#f6c453" />
    </svg>
  );
}
