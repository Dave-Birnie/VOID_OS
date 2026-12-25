/** The VOID OS logo. Its colours are the gradient in the root layout. */
export function Logo() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <g fill="none" stroke="url(#logoGrad)" strokeWidth="12"><path d="M100 20A80 80 0 0 1 175 75" /><path d="M100 20A80 80 0 0 0 25 75" /><path d="M25 125A80 80 0 0 0 100 180" /><path d="M175 125A80 80 0 0 1 100 180" /></g>
      <path d="M30 75 100 165 170 75H132L100 125 68 75z" fill="url(#logoGrad)" />
    </svg>
  );
}

/** Gideon, the small robot from VOID OS itself. The colours are in member.css. */
export function Bot() {
  return (
    <svg className="bot" viewBox="0 0 64 72" aria-hidden="true" focusable="false">
      <path className="bot-arm" d="M21 53q-7 1-8 7M43 53q7 1 8 7" />
      <path className="bot-shell" d="M21 49h22v8a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z" /><circle className="bot-heart" cx="32" cy="56" r="3" />
      <path className="bot-stem" d="M32 13V7" /><circle className="bot-ball" cx="32" cy="5" r="3.6" />
      <rect className="bot-ear" x="5" y="24" width="8" height="12" rx="3.5" /><rect className="bot-ear" x="51" y="24" width="8" height="12" rx="3.5" />
      <rect className="bot-shell" x="9.5" y="12" width="45" height="36" rx="14" /><rect className="bot-face" x="15" y="18" width="34" height="24" rx="9" />
      <g className="bot-eyes"><ellipse cx="25" cy="28" rx="3.1" ry="4.1" /><ellipse cx="39" cy="28" rx="3.1" ry="4.1" /></g>
      <path className="bot-smile" d="M28 35.5q4 3.2 8 0" />
    </svg>
  );
}
