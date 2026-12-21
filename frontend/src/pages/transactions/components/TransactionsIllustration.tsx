/** Decorative picture for the "no transactions yet" state: a list card with a plus badge. */
export function TransactionsIllustration() {
  return (
    <svg
      width="92"
      height="74"
      viewBox="0 0 92 74"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="text-primary"
    >
      <rect x="0" y="0" width="84" height="66" rx="10" className="fill-primary-tint" />
      <rect x="12" y="14" width="38" height="6" rx="3" fill="currentColor" opacity="0.3" />
      <rect x="12" y="28" width="60" height="5" rx="2.5" fill="currentColor" opacity="0.18" />
      <rect x="12" y="41" width="48" height="5" rx="2.5" fill="currentColor" opacity="0.18" />
      <circle cx="74" cy="56" r="16" fill="currentColor" />
      <path d="M74 48v16M66 56h16" stroke="white" strokeWidth="2.75" strokeLinecap="round" />
    </svg>
  )
}
