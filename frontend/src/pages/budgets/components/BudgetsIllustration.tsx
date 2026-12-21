/** Decorative picture for the empty Budgets screen: a budget ring with a plus badge. */
export function BudgetsIllustration() {
  return (
    <svg
      width="108"
      height="88"
      viewBox="0 0 108 88"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="text-primary"
    >
      <rect x="0" y="0" width="96" height="76" rx="12" className="fill-primary-tint" />
      <circle cx="40" cy="38" r="24" stroke="currentColor" strokeOpacity="0.14" strokeWidth="7" />
      {/* About a fifth of the ring filled in. */}
      <path
        d="M40 14a24 24 0 0 1 22.4 15.4"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="84" cy="64" r="20" className="fill-background" />
      <circle cx="84" cy="64" r="17" fill="currentColor" />
      <path d="M84 56v16M76 64h16" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
