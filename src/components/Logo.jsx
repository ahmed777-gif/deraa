// حانوت الفضل mark: the daraa's neckline drawn as one arch (also the shop's doorway) with the gold dessia diamond under it.
export function Mark({ size = 40 }) {
  return (
    <svg className="mark" viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id="mk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5674cf" /><stop offset="1" stopColor="#1b2b66" /></linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#mk)" />
      <path d="M17 50V31a15 15 0 0 1 30 0v19" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M32 31l7 8-7 8-7-8z" fill="#e0ad45" />
      <circle cx="32" cy="20.500" r="2.600" fill="#e0ad45" />
    </svg>
  );
}

export default function Logo({ name = 'حانوت الفضل', size = 40 }) {
  const main = name.replace(/^حانوت\s+/, '');
  return (
    <span className="logo-lockup">
      <Mark size={size} />
      <span className="logo-word"><small>حانوت</small><b>{main}</b></span>
    </span>
  );
}
